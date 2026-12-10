<p align="center"><a href="MiMiMo-Deep-Dive.zh.md">简体中文</a> · <b>English</b> · <a href="../README.md">Deep Dives Catalog</a> · <a href="../../README.md">Loop Transformer Atlas Home</a></p>

# MiMiMo Deep Dive: Scaling Looped Transformers to a 700B MoE — Structural Regularization & Efficiency in Depth

> **Paper Metadata**
> - **Title:** *Scaling Looped Language Models: Regularization and Efficiency in Depth*
> - **Authors & Affiliations:** Boyi Zeng$^{1,2,*}$, Jianyu Wei$^1$, Bo Yang$^1$, Zekang Li$^1$, Shijie Cao$^1$, Zhouhan Lin$^2$, Fuli Luo$^{1,\diamond,\dagger}$ ($^1$LLM-Core Xiaomi; $^2$LUMIA Lab, Shanghai Jiao Tong University)
> - **Version & Scope:** [`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1) (Submitted 8 Dec 2026 · 18 pages, 5 appendices, 3 full checkpoint tables)
> - **Atlas Placement:** Primary family [`F04 · Looped Mixture of Experts`](../../survey/Loop_Transformer_Survey_zh_illustrated.md) (spanning `F03 · Scaled Pretraining & Architectures` and `F07 · Retrofitting`) | Reading lenses: `B · Build a looped model` & `D · Convert a checkpoint`
> - **Figures & Evidence Discipline:** All 10 embedded figures are extracted verbatim from [`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1) without modifying plotted curves or annotations, with exact paper figure numbers, PDF pages, and provenance documented below and in [`figures/SOURCES.md`](figures/SOURCES.md). Throughout this guide, **paper facts**, **derived analysis**, and **unmeasured boundaries** are explicitly separated.

---

## Table of Contents

1. [One-Page Executive Summary](#sec-summary)
2. [Problem & Motivation: Closing the 700B Controlled-Study Gap](#sec-problem)
3. [Base Architecture Anatomy: Why HySparse2 (708.9B MoE) Fits a Self-Decoder Loop](#sec-base-arch)
4. [The Loop Design Space: Execution Order (Layer vs Model) & Sharing Granularity (Expert-Tied vs Upcycling)](#sec-design-space)
5. [Core Mechanics & Formalization: Unrolled Execution, KV Bridging/Reuse & Parameter Ledger](#sec-mechanism)
6. [Finding 1 — Parameter Efficiency: Matching +38% Depth Upcycling with 1/50th the Added Parameters](#sec-param-eff)
7. [Finding 2 — Structural Self-Regularization: Disentangling Weight Sharing from Depth under Repetition](#sec-regularization)
8. [Finding 3 — Token Efficiency: Higher Agent Pass Rates via Fewer Turns & Shorter Rollouts](#sec-token-eff)
9. [Complete Quantitative Ledger: All Three Training Regimes (700B SFT / 24B CPT / 24B From-Scratch)](#sec-full-tables)
10. [Position in Loop Transformer Atlas: Cross-Model Comparison (vs Looped DeepSeek-V4.1, GLM-5.4, Foil, Universal YOCO)](#sec-landscape)
11. [Limitations, Unmeasured Quantities & Actionable Engineering Takeaways](#sec-limitations)
12. [Common Misreadings, FAQ & Glossary](#sec-faq)
13. [Paper Figure Index & Primary References](#sec-references)

---

<a id="sec-summary"></a>

## 1. One-Page Executive Summary

**Core thesis:** LLM-Core Xiaomi conducts the first controlled scaling study of looped language models at **700B-parameter MoE scale** (`708.9B` total / `~24B` active per token, built on **HySparse2**). Adding a second pass over the 22-layer block (`L2–L23`) of the pretrained self-decoder and comparing five architectures under identical data and hyperparameters, the authors show that **tying only the routed experts while untying the lightweight non-expert layers** — the **Expert-Tied Loop**, dubbed **MiMiMo** — achieves the strongest generalization at 700B scale and delivers three concrete payoffs: **parameter efficiency**, **structural self-regularization against repeated data**, and **agentic token efficiency** (Section 1, PDF pp. 1–2).

![Figure 1: MiMiMo overview — parameter efficiency, self-regularization, and token efficiency](figures/fig1_overview.png)
> **Source & Reading Guide:** Original **Figure 1** from Zeng et al., *Scaling Looped Language Models: Regularization and Efficiency in Depth* ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 1, source asset `figures/teaser.pdf`).  
> - **How to read it:** (a) Compares three equal-FLOPs ways to add a second pass over `L2–L23` (`Model loop`, `Expert-tied loop`, `Depth upcycling`) across added parameters, validation and held-out loss gains over `Vanilla`, and three agentic benchmarks. (b) Tracks `Expert-tied loop − Vanilla` loss differences over 87B SFT tokens: training loss crosses *above* Vanilla at ~46B tokens (`+0.014` at 87B), while validation loss drops monotonically to `-0.072`. (c) Summarizes pass-rate jumps alongside relative generated tokens per rollout.  
> - **What it proves:** At matched training tokens in 700B agentic SFT, adding just `+0.74%` parameters beats all models on unseen losses and matches `+38%` depth upcycling on benchmarks while generating `11%–36%` fewer tokens.  
> - **What it does NOT prove:** Comparisons against `Vanilla` (`47` layer executions) are **equal-token**, not equal-FLOPs (`69` executions, `~1.5×` layer count, `~1.7×` training step time). Strict equal-FLOPs comparisons hold *among* the three loops and depth upcycling.

### Verified Numbers at a Glance

| Pillar | Core Paper Finding | Key Verified Numbers & Comparison Regime | Paper Locator |
|---|---|---|---|
| **Parameter Efficiency** | In `L2–L23` of the 708.9B HySparse2 MoE, the 384 routed experts hold **98%** (`265.8B`) of the block's parameters. Tying experts and copying only non-expert weights (**MiMiMo**) uses **1/50th** the added parameters of depth upcycling | Added params: **`+5.26B (+0.74%)`** vs Upcycling `+271.0B (+38.2%)`; 87B SFT val loss **`0.571`** vs Upcycling `0.573` / Model loop `0.582` / Vanilla `0.643`; held-out loss **`1.699`** vs `1.702` / `1.710` / `1.756` | §§2–3, Fig. 1a, Fig. 5, App. A, Table E.1 (PDF pp. 1, 3, 6, 14, 17) |
| **Order & Sharing Granularity** | Block-level (`Cycle` / Model loop) beats in-place layer-level (`Sequence` / Layer loop) in all 3 regimes. On **pretrained checkpoints**, Expert-tied beats full-sharing Model loop; **from scratch**, Model loop beats Expert-tied | 700B SFT @ 67B: DeepSWE `38.9%` (Model) vs `22.7%` (Layer); @ 87B: `44.0%` (Expert-tied) vs `37.2%` (Model). 24B from-scratch repeated-source val loss: `1.402` (Model) < `1.419` (Expert-tied) | §3, Figs. 3–4, Tables E.1–E.3 (PDF pp. 5, 17–18) |
| **Structural Self-Regularization** | Under repeated training on scarce data (up to 8× in SFT; 6.9× in 24B CPT/from-scratch), weight sharing resists memorization: **higher** training loss, **lower** validation loss, with gains growing monotonically with repetition | 700B SFT @ 87B: train loss `+0.014` above Vanilla, val loss `-0.072` (`-11%`) below Vanilla; on 8× sources, `+0.029` higher on seen samples and `-0.089` lower on unseen samples. 24B CPT @ 6.9×: Upcycling expert copies drift `79%` apart and overfit to `+0.020` worse than Vanilla, while MiMiMo stays `-0.060` better | §4, Fig. 1b, Figs. 6–8, Apps. C–D (PDF pp. 7–9, 15–16) |
| **Agentic Token Efficiency** | On DeepSWE, AutomationBench, and an internal feature-request suite, MiMiMo solves substantially more tasks with fewer generated tokens and fewer model requests | Pass rates: DeepSWE `44.0%` vs `23.0%` (`+20.9 pp`), AutomationBench `44.3%` vs `35.8%` (`+8.5 pp`), Internal `49.7%` vs `40.5%` (`+9.2 pp`); generated tokens **`-32%` / `-11%` / `-36%`** overall, and **`-32%` / `-14%` / `-38%`** on matched tasks solved by both models | §5, Fig. 1c, Fig. 9, App. B, Table E.1 (PDF pp. 1, 9, 15, 17) |

---

<a id="sec-problem"></a>

## 2. Problem & Motivation: Closing the 700B Controlled-Study Gap

**Key takeaway:** Prior controlled studies of looped language models (e.g., Huginn-3.5B, Ouro-2.6B, MoEUT, SMELT, Loopie, Foil) topped out at tens of billions of parameters and predominantly trained from scratch (§1, PDF p. 2). Moving an order of magnitude up to a **700B sparse MoE** fine-tuned on **long-horizon agentic trajectories** raises two unresolved questions:

1. **Structural design at 700B MoE scale:** When routed experts account for `98%` of block parameters, how should a second pass be constructed on top of a pretrained checkpoint — repeating each layer in place (`Layer loop`), repeating the whole block with full weight sharing (`Model loop`), sharing only the experts (`Expert-tied loop`), or duplicating every parameter (`Depth upcycling`)?
2. **Mechanism and real-world payoff:** High-quality long-horizon agent trajectories (averaging `~84K` tokens) are scarce, forcing multi-epoch repetition (up to 8 epochs) that triggers classic memorization-driven overfitting (Hernandez et al., 2022; Muennighoff et al., 2023; Xue et al., 2023). Does looping genuinely help under these conditions, is any regularization gain caused by **weight sharing** or merely **extra depth**, and does extra depth per token reduce the explicit tokens an agent must generate to finish a task?

---

<a id="sec-base-arch"></a>

## 3. Base Architecture Anatomy: Why HySparse2 (708.9B MoE) Fits a Self-Decoder Loop

Understanding MiMiMo starts with its base architecture, **HySparse2** (`arXiv:2609.26368`), described in §2 and Appendix A (PDF pp. 3, 14).

### 3.1 Model Specifications (700B Main vs 24B Heavy-Training Runs)

| Specification | 700B Main Model (Agentic SFT) | 24B Auxiliary Model (12-Layer CPT & From-Scratch) |
|---|---|---|
| **Total / Active Parameters** | **`708.9B`** total (incl. `~139B` hashed n-gram embedding tables + small vision/audio encoders); **`~24B`** active/token | **`24.1B`** text-only (no hashed n-gram tables); active params/token not reported |
| **Layers / Hidden Size $d$** | **`47` layers** (`L0–L46`), $d = 4096$ | **`12` layers** (`L0–L11`), $d = 1408$ |
| **MLP / MoE Layout** | `L0`: dense MLP; `L1–L46`: MoE with **`384` routed experts (Top-8) + `1` always-active shared expert** | `L0`: dense MLP; `L1–L11`: MoE with **`512` routed experts (Top-8)** |
| **Residual & Vocabulary** | **4-stream manifold-constrained hyper-connections (mHC)**; hashed 2-gram & 3-gram embeddings added at input, `L11`, and `L23` | Same model family, without hashed n-gram embeddings |
| **Self-Decoder (First Half)** | **`L0–L23` (24 layers):** Sliding-window attention (`window = 512`) everywhere except **two global layers (`L11`, `L23`)** | **`L0–L6` (7 layers):** `L6` global attention; all other layers sliding-window (`512`) |
| **Cross-Decoder (Second Half)** | **`L24–L46` (23 layers):** Computes **no K/V from its own hidden states**. Three global layers (`L29, L35, L41`) build K/V from `L11`/`L23` inputs (**KV bridging**); four 5-layer sparse groups (`L24–28, L30–34, L36–40, L42–46`) reuse K/V & selected tokens of the global layer below (**KV reuse**) | **`L7–L11` (5 layers):** Build K/V from the input of `L6` |
| **Looped Block & Executions** | **`L2–L23` (22 layers)** executed twice → **`47 → 69` executions/token** (`1.47×`) | **`L1–L6` (6 layers)** executed twice → **`12 → 18` executions/token** (`1.50×`) |
| **Context Window** | Pretrained checkpoint at **256K**; served in **FP8 at 512K** during agent eval | Sequence length **32K** ($2^{15}$) |

### 3.2 Architectural Synergy: Why Loop Only the Self-Decoder (`L2–L23`)?

Inspecting **Figure 2(a)** and **Figure A.1(a)** reveals why HySparse2's YOCO-style split makes `L2–L23` an ideal loop boundary:

1. **Shallow Prelude (`L0–L1`) runs once:** Keeps the lone dense MLP (`L0`) and initial local mixing outside the loop.
2. **Cross-Decoder (`L24–L46`) runs once and reads ONLY Pass 2:** Because the entire 23-layer cross-decoder acts as a KV-bridging/KV-reusing readout stack, feeding it solely from Pass 2's refined `L11` and `L23` inputs delivers the full benefit of two-pass self-decoder refinement without duplicating any cross-decoder layers or cross-decoder KV caches.
3. **Exact KV Bridging & Reuse Topology (verified directly from Fig. 2a & Fig. A.1a):**
   - `L29 (Global)` bridges K/V from the **input of `L23` in Pass 2**;
   - `L35 (Global)` and `L41 (Global)` bridge K/V from the **input of `L11` in Pass 2**;
   - Sparse groups reuse the global layer immediately below them: `L23 (Pass 2) → L24–28`, `L29 → L30–34`, `L35 → L36–40`, `L41 → L42–46`.

---

<a id="sec-design-space"></a>

## 4. The Loop Design Space: Execution Order & Sharing Granularity

All five compared models start from the same pretrained checkpoint and train on identical batches in identical order (§2, PDF pp. 3–4). The four deepened models all execute **69 layers per token** at matched FLOPs, isolating two orthogonal axes: **execution order** and **weight-sharing granularity**.

![Figure 2: MiMiMo architecture and the five compared models](figures/fig2_variants.png)
> **Source & Reading Guide:** Original **Figure 2** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 3, source `figures/loop_variants.tex`).  
> - **How to read it:** (a) Shows MiMiMo's attention layout and orange loopback edge from `L23` to `L2` with blue KV-bridging and green KV-reuse arrows. (b) Unrolls the execution sequence of all five models. In each layer box, the thin top strip represents **attention, router, and norms (`2%` of block params)** and the large bottom body represents the **routed experts (`98%` of block params)**; **orange = shared weights (tied)**, **purple = separate copy (untied)**.

### Controlled Comparison Matrix

| Model | Execution Order (`L2–L23`) | Executions / Token | Tied Weights | Untied Per-Pass Weights | 700B Added Params | 24B Added Params |
|---|---|---|---|---|---|---|
| **Vanilla** | `L2, L3, ..., L23` | `47` (24B: `12`) | N/A | — | `0` | `0` |
| **Layer loop** (`Sequence`) | `L2, L2, L3, L3, ..., L23, L23` | `69` (24B: `18`) | All weights | None | `0` | `0` |
| **Model loop** (`Cycle`) | `(L2..L23) → (L2..L23)` | `69` (24B: `18`) | All weights | None | `0` | `0` |
| **Expert-tied loop (MiMiMo)** | `(L2..L23) → (L2..L23)` | `69` (24B: `18`) | **384 routed experts only** (`98%` of block) | Attention, router, shared expert, expert latent in/out projections, norms, mHC residual mixing | **`+5.26B (+0.74%)`** | **`+0.5%`** |
| **Depth upcycling** (*18-layer* from scratch) | `(L2..L23) → (L2'..L23')` | `69` (24B: `18`) | **None** | Entire block including 384 routed experts | `+271.0B (+38.2%)` | `+53%` |

### Design Lesson 1: Repeat the Whole Block (`Model Loop`), Never Each Layer in Place (`Layer Loop`)

![Figure 3: Three loops in 700B SFT — validation loss, held-out loss, and DeepSWE pass rate](figures/fig3_sharing.png)
> **Source & Reading Guide:** Original **Figure 3** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 5, source `figures/sharing.pdf`). `Layer loop` was stopped early at step 1084 (last checkpoint: 67B tokens) after trailing clearly on every metric.

![Figure 4: Three loops in 24B 12-layer continued pretraining — exact same ranking](figures/fig4_design12.png)
> **Source & Reading Guide:** Original **Figure 4** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 5, source `figures/design12.pdf`). Plots loss differences relative to `Vanilla` (lower is better); top ticks `2× / 4× / 6×` denote completed readings of the repeated 20B high-quality subset.

- **Quantitative gap:** At 67B tokens in 700B SFT, `Layer loop` reduces validation loss over `Vanilla` by only `0.027` — half of `Model loop`'s `0.053` — and trails by **`16.2` percentage points** on DeepSWE (`22.7%` vs `38.9%`; §3, Table E.1). `Model loop` also beats `Layer loop` at all 6 checkpoints in both 24B continued pretraining (Fig. 4) and 24B from-scratch runs (Table E.3).
- **Resolving prior literature:** Unlike Takase & Kiyono (2023), who saw no consistent winner between `Sequence` and `Cycle` on small translation models, this study establishes a clean **`Cycle > Sequence`** hierarchy across all three modern LLM regimes, aligning with Du et al. (2024)'s model-growth finding that stacking full blocks beats duplicating layers in place (§6, PDF p. 10).

### Design Lesson 2: On Pretrained Checkpoints, Untie Non-Experts (`Expert-Tied`) — But Watch Out From Scratch!

- **Pretrained checkpoints (700B SFT & 24B CPT):** `Expert-tied loop` outperforms `Model loop` at every single checkpoint in both runs (Figs. 3 & 4), finishing **`+6.8 pp`** ahead on DeepSWE (`44.0%` vs `37.2%`), `+3.8 pp` on AutomationBench (`44.3%` vs `40.5%`), and `+1.5 pp` on the internal benchmark (`49.7%` vs `48.2%`).
- **From-scratch reversal (24B, Table E.3):** When trained from random initialization, **`Model loop` beats `Expert-tied loop`** (`1.402` vs `1.419` on repeated-source validation, exact unrounded gap `0.016`; `2.310` vs `2.316` held-out).
- **Why the flip happens (§3 & App. C):** In pretrained runs, both per-pass copies of attention, routers, and norms start **identical to the pretrained layer**, so untying them lets Pass 1 and Pass 2 gently specialize routing and attention without breaking feature alignment. In the from-scratch run, those per-pass copies were **randomly initialized independently**, losing early representational alignment and weakening the structural tie.

---

<a id="sec-mechanism"></a>

## 5. Core Mechanics & Formalization: Unrolled Execution & Parameter Ledger

![Figure A.1: MiMiMo unrolled execution and per-layer expert-tied anatomy](figures/figA1_arch_full.png)
> **Source & Reading Guide:** Original **Figure A.1** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 14, source `figures/arch_full.tex`).  
> - **How to read it:** (a) Unrolls all 69 executed layers from bottom to top (`L0–1` → Pass 1 `L2–23` → Pass 2 `L2–23` → Cross-Decoder `L24–46`), visually confirming that Pass 1's `L11`/`L23` have no bridge edges into the cross-decoder. (b) Zooms into a single looped layer across Pass 1 and Pass 2: each pass runs its own Attention and Router (plus shared expert, latent projections, norms, and residual-mixing weights) feeding into the **single shared bank of 384 routed experts**.

### 5.1 Formalized Unrolled Forward Pass (Reconstructed from §2 & Appendix A)

> *Note: The paper presents the mechanism in prose and diagrams rather than equations; the notation below formalizes the exact tensor flow and tying boundary specified in §2, Appendix A, and Figure A.1.*

Let $\mathbf{H}^{(0)} \in \mathbb{R}^{L \times 4 \times d}$ ($d=4096$) denote the 4-stream hyper-connection hidden state after `Embeddings` and Prelude layers `L0–L1`. For each layer $\ell \in \{2,\dots,23\}$ and pass $p \in \{1,2\}$:

$$
\mathbf{H}_{\ell}^{(p)} = \mathcal{F}_{\ell}\!\left(\mathbf{H}_{\ell-1}^{(p)};\; \underbrace{\Theta_{\ell}^{\text{attn},(p)},\; \Theta_{\ell}^{\text{router},(p)},\; \Theta_{\ell}^{\text{misc},(p)}}_{\text{Per-pass copy }(+0.74\%)},\; \underbrace{\Theta_{\ell}^{\text{experts}}}_{\text{Tied across passes }(98\% \text{ of block})}\right)
$$

where:
- **Per-pass untied weights** (6 component groups, Appendix A, PDF p. 14): (1) self-attention, (2) MoE router, (3) always-active shared expert, (4) projections into and out of expert latent space, (5) normalization layers, and (6) 4-stream mHC residual-mixing parameters. Both copies initialize from the same pretrained layer $\ell$.
- **Tied weights** $\Theta_{\ell}^{\text{experts}}$: the **384 routed experts** per layer (`265.8B` across `L2–L23`).
- **Pass handoff:** $\mathbf{H}_{1}^{(2)} = \mathbf{H}_{23}^{(1)}$ (direct feed of Pass 1 output into Pass 2 input; no extra gating module or input-anchor injection).
- **KV caches:** Each pass computes its own keys and values (`window = 512` for 20 SWA layers; full sequence for `L11` and `L23`). The cross-decoder (`L24–L46`) reads **only Pass 2** via KV bridging (`L23 → L29`, `L11 → L35, L41`) and KV reuse.

### 5.2 Parameter & Training Compute Ledger (Appendix A & `numbers.tex`)

| Item | Exact Value | Verification & Notes |
|---|---|---|
| Base model parameters | **`708.9B`** | Includes `~139B` hashed n-gram tables + vision/audio encoders; `~24B` active/token |
| `L2–L23` full block (`Depth upcycling` delta) | **`+271.0B` (`+38.2%`)** | `271.0 / 708.9 = 38.23%` (referred to as `38%` in main text) |
| Routed experts in `L2–L23` | **`265.8B`** | `265.8 / 271.0 = 98.1%` of block parameters (`98%` in text) |
| Non-expert weights in `L2–L23` (`MiMiMo` delta) | **`+5.26B` (`+0.74%`)** | `5.26 / 708.9 = 0.742%`; **`1 / 51.5`** of upcycling's parameter delta (`one-fiftieth`) |
| Layer execution ratio vs wall-clock step time | **`69 / 47 = 1.47×`** vs **`~1.7×`** | On identical GPU counts, a `Model loop` training step takes `~1.7×` a `Vanilla` step |
| SFT optimization recipe | Muon (matrices) + AdamW (others) | Global batch `64 × 1M (2²⁰) = 67M` tok/step; `1300` steps (`87B` tok); Peak LR `5×10⁻⁵` (75-step warmup, linear decay to `5×10⁻⁶`); WD `0.1`; clip `2.0` |

> **Intuition (Derived analysis):** In a 384-expert Top-8 MoE, the non-expert control plane (attention + router + norms + residual mixing) costs `<1%` of parameters yet governs *what context each pass attends to* and *which 8 experts out of 384 each pass dispatches to*. Untying only this `2%` control plane gives Pass 1 and Pass 2 distinct routing/attention policies over the same `265.8B` knowledge bank — unlocking functional specialization across passes without incurring the memory blowup or overfitting risk of duplicating experts.

---

<a id="sec-param-eff"></a>

## 6. Finding 1 — Parameter Efficiency: Matching +38% Upcycling with 1/50th the Parameters

![Figure 5: Expert-tied loop vs depth upcycling in 700B SFT](figures/fig5_match.png)
> **Source & Reading Guide:** Original **Figure 5** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 6, source `figures/match.pdf`).  
> - **Key observations:**
>   1. **Half the overfitting rebound (Fig. 5a):** Validation loss bottoms out near 27B tokens for all models as repeated batches take over. From 27B to 87B, `Vanilla` rebounds upward by **`+0.082`** (`0.562 → 0.643`), whereas `MiMiMo` rises by only **`+0.042`** (`0.529 → 0.571`) and maintains the lowest validation and held-out losses of all five models from 40B tokens onward.
>   2. **Benchmarks (Fig. 5c):** Spending an extra `265.8B` expert parameters buys `Depth upcycling` a `0.017` lower training loss (`0.330` vs `0.347`) and **no reliable edge on unseen tasks**: DeepSWE `45.1%` vs `44.0%`, AutomationBench `44.8%` vs `44.3%`, and Internal `47.2%` vs **`49.7%`** (in MiMiMo's favor).
> - **Boundary:** SFT alone (87B tokens at low LR `5×10⁻⁵`) shows that duplicating experts is *unnecessary*; the next section proves why duplicating experts becomes actively *harmful* under heavier training.

---

<a id="sec-regularization"></a>

## 7. Finding 2 — Structural Self-Regularization: Sharing (Not Depth) Resists Repetition Overfitting

Section 4 (PDF pp. 7–9) builds a tight two-stage causal proof showing that looping acts as a structural regularizer driven specifically by **weight sharing**, not by extra depth.

### 7.1 Stage 1: The Repetition Fingerprint in 700B SFT

![Figure 6: Seen vs unseen loss divergence and repetition-stratified validation gains in 700B SFT](figures/fig6_marks.png)
> **Source & Reading Guide:** Original **Figure 6** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 7, source `figures/marks.pdf`).  
> - **How to read it:**
>   - **(a) Direct seen vs unseen probe (87B):** Hollow bars score one *trained* trajectory per source (`75` sources); solid bars score one *unseen* validation trajectory per source (`89` sources). On `1×` and `2–3×` sources, the loop beats Vanilla on both seen and unseen samples. On `4–6×` and `8×` sources, a classic regularization scissor opens: on `8×` sources the loop's loss is **`+0.029` higher** on seen trajectories (refusing to memorize) yet **`-0.089` lower** on unseen trajectories!
>   - **(b) Stratified validation gains over training:** Top labels (`2×, 3×, 4×, 5×`) mark where average draw count reaches those thresholds (`24B, 46B, 62B, 82B` tokens; from `50B` onward, `92%` of batch samples are repeats). Between 27B and 87B, the validation gain barely moves on `1×` sources (`0.023 → 0.030`), but nearly **triples** on `8×` sources (`0.036 → 0.105`).
>   - **(c) Held-out loss (36 external-pipeline sources, 5047 trajectories):** Vanilla stagnates (`1.753 → 1.756`) while MiMiMo widens its advantage from **`0.043`** at 27B to **`0.057` (`-3.2%`)** at 87B.
> - **No-repetition control (Appendix D):** In a separate 1-epoch SFT run (`100B` tokens, zero repeats, `Vanilla` vs `Model loop`), the loop's training loss stays **below** Vanilla through the very end (`-0.025` at 100B), with `18.6%` vs `5.1%` on DeepSWE and `-0.041` held-out loss at 67B. This rules out underfitting and confirms that the ~46B training-loss crossover in Fig. 1b is caused specifically by data repetition.

### 7.2 Stage 2: Disentangling Weight Sharing from Depth under Heavier Training (24B Runs)

Why did `Depth upcycling` still generalize nearly as well as `MiMiMo` in 700B SFT? The authors test the hypothesis on a `24.1B` 12-layer model trained heavily for **`162B` tokens**, where `85%` of tokens come from a `~20B`-token high-quality web/code subset read **`6.9` times** (Appendix C):

![Figure 7: Continued pretraining — loop overtakes upcycling as upcycling's two expert copies drift 79% apart](figures/fig7_heavy.png)
> **Source & Reading Guide:** Original **Figure 7** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 8, source `figures/heavy.pdf`).  
> - **How to read it:** (a) Training loss minus Vanilla (51-step centered mean): `Upcycling` plunges in sharp **epoch staircases** every time the 20B subset restarts, ending `-0.116` below Vanilla (`0.092` below MiMiMo). (b) Repeated-source validation loss: `Upcycling` tracks MiMiMo for the first 3 readings, then shoots sharply upward to **`+0.020` worse than Vanilla**, whereas MiMiMo stays **`-0.060` better than Vanilla**. (c) Relative Frobenius distance $\lVert W_1 - W_2\rVert_F / \lVert W_2\rVert_F$ between Pass 1 and Pass 2 expert copies in `Upcycling`: in SFT (`lr = 5×10⁻⁵`), the copies only drift **`5.2%`** apart — meaning SFT upcycling was *accidentally nearly weight-tied*! In continued pretraining (`lr = 1.5×10⁻³`), the copies drift **`79%`** apart, breaking the implicit tie and unleashing severe overfitting.

![Figure 8: From-scratch 12-layer run and end-of-training summary across all three regimes](figures/fig8_scratch.png)
> **Source & Reading Guide:** Original **Figure 8** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 8, source `figures/scratch.pdf`).  
> - **How to read it:** (a–b) From random initialization, the untied **18-layer model** drops to `-0.154` training loss (`0.729` vs MiMiMo's `0.851`) and explodes to **`+0.106`** validation loss above Vanilla, while all three loops remain `-0.020` to `-0.053` below Vanilla. (c) Unifies all three regimes into a single monotonic trend tracking how far apart the two passes' weights are:
>   - **700B SFT** (`5.2%` copy drift): Loop `-0.072` vs Upcycling `-0.070`
>   - **24B Continued Pretraining** (`79%` copy drift): Loop `-0.060` vs Upcycling `+0.020`
>   - **24B From Scratch** (100% independent init): Loop `-0.037` (`Model loop -0.053`) vs 18-layer `+0.106`

**Causal conclusion:** Regularization comes from the **tie between Pass 1 and Pass 2 weights**, not from extra depth alone. Looping enforces this tie permanently by construction (§4.2, PDF p. 9).

---

<a id="sec-token-eff"></a>

## 8. Finding 3 — Token Efficiency: Higher Pass Rates with 11%–36% Fewer Generated Tokens

![Figure 9: Generated tokens, model requests, and matched-solved token counts across three agentic benchmarks](figures/fig9_rollout.png)
> **Source & Reading Guide:** Original **Figure 9** from Zeng et al. ([`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), PDF p. 9, source `figures/rollout.pdf`). Evaluated at 87B SFT checkpoint in FP8 with 512K context.  
> - **Why panel (c) is essential:** Failed agent rollouts often spin until timeout or step caps. Panel (c) eliminates selection bias by restricting to **tasks solved by both models** (`47/113` on DeepSWE, `170/600` on AutomationBench, `98/200` on Internal) and comparing only their passing rollouts — confirming that MiMiMo still uses **`32%` / `14%` / `38%` fewer tokens** on the exact same problems.

### Turn-Level Decomposition (Including Derived Tokens/Request Ratio)

Dividing Fig. 9(a) by Fig. 9(b) clarifies *where* the token savings come from (the *Tokens / Request* column below is a derived ratio from the paper's Fig. 9a–b values, not printed as a separate table in the paper):

| Benchmark (Protocol) | Model | Pass Rate (%) | Tokens / Rollout | Requests / Rollout | Derived: Tokens / Request | Matched-Solved Passing Tokens ($n$ tasks) |
|---|---|---:|---:|---:|---:|---:|
| **DeepSWE**<br>(113 tasks × 3 rollouts, 4h cap) | Vanilla | `23.0%` | `122K` | `185` | `~659` | `104K` ($n=47$) |
| | **MiMiMo** | **`44.0%` (`+20.9 pp`)** | **`83K` (`-32%`)** | **`123` (`-33%`)** | `~675` (flat) | **`70K` (`-32%`)** |
| **AutomationBench**<br>(600 tasks × 1 rollout, ≤50 steps) | Vanilla | `35.8%` | `8.8K` | `18.5` | `~476` | `8.0K` ($n=170$) |
| | **MiMiMo** | **`44.3%` (`+8.5 pp`)** | **`7.8K` (`-11%`)** | **`17.9` (`-3%`)** | `~436` (`-8%`) | **`6.8K` (`-14%`)** |
| **Internal Feature-Request**<br>(200 tasks / 167 repos × 3 rollouts, 3h cap) | Vanilla | `40.5%` | `77K` | `103` | `~748` | `54K` ($n=98$) |
| | **MiMiMo** | **`49.7%` (`+9.2 pp`)** | **`49K` (`-36%`)** | **`66` (`-35%`)** | `~742` (flat) | **`34K` (`-38%`)** |

**Mechanistic takeaway:**
- On both repository-level coding suites (DeepSWE and Internal), per-request generation length is **virtually unchanged** (`~675 vs ~659` and `~742 vs ~748` tokens/request, matching §5's observation *"each about as long as the vanilla model's"*). Virtually the entire `32%–36%` token reduction comes from taking **`~1/3` fewer agent turns** (`185 → 123`, `103 → 66`) — fewer dead-end edits, retries, and tool loops!
- On AutomationBench (short REST-API workflows capped at 50 steps), requests fall modestly (`-3%`) while per-turn verbosity drops slightly (`-8%`), yielding `-11%` overall (`-14%` on matched solved tasks).
- **Compute-budget sanity check (Derived analysis):** Because each MiMiMo token executes `69/47 ≈ 1.47×` as many layers as Vanilla, rough total decode layer-executions per rollout scale as `1.47 × (1 - 0.32) ≈ 1.00×` on DeepSWE and `1.47 × (1 - 0.36) ≈ 0.94×` on Internal — roughly break-even on decode compute while eliminating **one-third of environment tool runs and multi-turn prompt prefills**! On AutomationBench (`1.47 × 0.89 ≈ 1.31×`), net model compute per rollout remains higher. Because the paper does not report inference latency or serving FLOPs, real-world cost savings must be measured per serving stack.

---

<a id="sec-full-tables"></a>

## 9. Complete Quantitative Ledger: All Three Training Regimes

Full checkpoint results transcribed and cross-checked from Appendix E (Tables E.1–E.3, PDF pp. 17–18).

### 9.1 700B Agentic SFT (Table E.1, 87B Tokens)

| Model | 27B | 40B | 54B | 67B | 87B | | 27B | 40B | 54B | 67B | 87B |
|---|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|
| ***Training loss*** | | | | | | ***DeepSWE (%)*** | | | | | |
| Vanilla | `0.494` | `0.444` | `0.407` | `0.368` | `0.333` | | `4.7` | `12.7` | `17.1` | `18.9` | `23.0` |
| Upcycling | `0.482` | `0.436` | `0.402` | `0.365` | `0.330` | | `19.2` | `33.9` | `42.8` | `41.3` | `45.1` |
| **Expert-tied (MiMiMo)** | `0.485` | `0.442` | `0.412` | `0.379` | `0.347` | | `21.8` | `30.4` | `35.1` | `41.0` | **`44.0`** |
| Model loop | `0.492` | `0.447` | `0.416` | `0.382` | `0.350` | | `19.5` | `33.0` | `33.6` | `38.9` | `37.2` |
| Layer loop | `0.493` | `0.447` | `0.414` | `0.377` | — | | `7.7` | `22.1` | `23.0` | `22.7` | — |
| ***Validation loss*** | | | | | | ***AutomationBench (%)*** | | | | | |
| Vanilla | `0.562` | `0.574` | `0.586` | `0.614` | `0.643` | | — | — | — | `36.5` | `35.8` |
| Upcycling | `0.528` | `0.530` | `0.539` | `0.552` | `0.573` | | — | — | `39.8` | `42.7` | `44.8` |
| **Expert-tied (MiMiMo)** | `0.529` | **`0.529`** | **`0.535`** | **`0.551`** | **`0.571`** | | — | — | `40.5` | `42.7` | **`44.3`** |
| Model loop | `0.537` | `0.537` | `0.542` | `0.560` | `0.582` | | — | — | `40.7` | `40.3` | `40.5` |
| Layer loop | `0.552` | `0.559` | `0.569` | `0.587` | — | | — | — | — | `38.0` | — |
| ***Held-out loss*** | | | | | | ***Internal benchmark (%)*** | | | | | |
| Vanilla | `1.753` | `1.750` | `1.754` | `1.755` | `1.756` | | — | — | — | `40.2` | `40.5` |
| Upcycling | `1.710` | `1.702` | `1.702` | `1.702` | `1.702` | | — | — | `48.0` | `47.8` | `47.2` |
| **Expert-tied (MiMiMo)** | `1.710` | `1.702` | **`1.700`** | **`1.699`** | **`1.699`** | | — | — | `48.5` | `48.0` | **`49.7`** |
| Model loop | `1.728` | `1.713` | `1.712` | `1.711` | `1.710` | | — | — | `43.8` | `48.0` | `48.2` |
| Layer loop | `1.742` | `1.737` | `1.739` | `1.738` | — | | — | — | — | `43.0` | — |

### 9.2 24.1B 12-Layer Continued Pretraining (Table E.2, 162B Tokens / 6.9× Repeated Subset)

| Metric / Models | 27B (1.1×) | 54B (2.3×) | 81B (3.4×) | 107B (4.6×) | 134B (5.7×) | 162B (6.9×) |
|---|---:|---:|---:|---:|---:|---:|
| **Training loss** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `1.158` / `1.129` / `1.137` / `1.143` / `1.149` | `1.080` / `1.035` / `1.056` / `1.061` / `1.068` | `1.014` / `0.953` / `0.989` / `0.995` / `1.001` | `0.946` / `0.868` / `0.921` / `0.928` / `0.932` | `0.873` / `0.776` / `0.849` / `0.856` / `0.858` | `0.796` / `0.680` / `0.772` / `0.780` / `0.781` |
| **Val (repeated sources)** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `1.187` / `1.154` / `1.159` / `1.164` / `1.169` | `1.198` / `1.152` / `1.154` / `1.156` / `1.171` | `1.231` / `1.184` / `1.184` / `1.195` / `1.207` | `1.278` / `1.261` / **`1.214`** / `1.220` / `1.252` | `1.328` / `1.349` / **`1.277`** / `1.281` / `1.317` | `1.417` / `1.437` / **`1.357`** / `1.363` / `1.382` |
| **Val (other sources)** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `1.458` / `1.432` / `1.436` / `1.440` / `1.445` | `1.461` / `1.427` / `1.430` / `1.434` / `1.443` | `1.465` / `1.427` / `1.432` / `1.439` / `1.448` | `1.469` / `1.437` / **`1.430`** / `1.437` / `1.452` | `1.469` / `1.440` / **`1.433`** / `1.439` / `1.455` | `1.476` / `1.440` / **`1.437`** / `1.445` / `1.455` |
| **Held-out loss** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `2.151` / `2.055` / `2.071` / `2.096` / `2.106` | `2.169` / `2.051` / `2.068` / `2.073` / `2.110` | `2.236` / `2.099` / `2.112` / `2.134` / `2.159` | `2.264` / `2.148` / **`2.108`** / `2.136` / `2.190` | `2.278` / `2.167` / **`2.132`** / `2.163` / `2.209` | `2.290` / `2.145` / **`2.114`** / `2.152` / `2.188` |

### 9.3 24.1B 12-Layer From-Scratch Pretraining (Table E.3, 162B Tokens / 6.9× Repeated Subset)

| Metric / Models | 27B (1.1×) | 54B (2.3×) | 81B (3.4×) | 107B (4.6×) | 134B (5.7×) | 162B (6.9×) |
|---|---:|---:|---:|---:|---:|---:|
| **Training loss** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `1.513` / `1.493` / `1.511` / `1.495` / `1.515` | `1.298` / `1.255` / `1.278` / `1.267` / `1.284` | `1.193` / `1.130` / `1.168` / `1.161` / `1.174` | `1.099` / `1.011` / `1.072` / `1.068` / `1.079` | `0.997` / `0.877` / `0.969` / `0.967` / `0.976` | `0.883` / `0.729` / `0.851` / `0.854` / `0.860` |
| **Val (repeated sources)** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `1.478` / `1.460` / `1.472` / **`1.456`** / `1.478` | `1.313` / `1.282` / `1.292` / **`1.276`** / `1.299` | `1.277` / `1.254` / `1.247` / **`1.238`** / `1.263` | `1.303` / `1.291` / `1.264` / **`1.255`** / `1.278` | `1.349` / `1.411` / `1.314` / **`1.305`** / `1.327` | `1.456` / `1.561` / `1.419` / **`1.402`** / `1.435` |
| **Val (other sources)** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `1.836` / `1.817` / `1.832` / `1.821` / `1.839` | `1.653` / `1.622` / `1.635` / `1.624` / `1.641` | `1.598` / `1.566` / `1.572` / **`1.563`** / `1.581` | `1.581` / `1.550` / `1.551` / **`1.543`** / `1.559` | `1.573` / `1.555` / `1.542` / **`1.535`** / `1.550` | `1.580` / `1.559` / `1.548` / **`1.540`** / `1.556` |
| **Held-out loss** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `2.738` / `2.723` / `2.722` / **`2.703`** / `2.737` | `2.399` / `2.360` / `2.365` / **`2.318`** / `2.386` | `2.354` / `2.297` / `2.290` / **`2.255`** / `2.321` | `2.352` / `2.302` / `2.274` / **`2.242`** / `2.305` | `2.373` / `2.373` / `2.293` / **`2.271`** / `2.315` | `2.407` / `2.385` / `2.316` / **`2.310`** / `2.346` |

---

<a id="sec-landscape"></a>

## 10. Position in Loop Transformer Atlas: Cross-Model Comparison

| Model / Paper | Org & Date | Scale & Backbone | Loop Scope & $T$ | Sharing & Added Params | Cross-Pass KV Policy | Distinct Positioning |
|---|---|---|---|---|---|---|
| **MiMiMo** (`arXiv:2612.13385v1`) | LLM-Core Xiaomi & SJTU (Dec 2026) | **708.9B MoE** (`24B` active; HySparse2 + 4-stream mHC) | **Self-Decoder `L2–L23`**, $T=2$ (`47→69`) | Full SFT/CPT; tie 384 routed experts (`98%`), untie attn/router/norms/shared-expert (**`+0.74%`**) | Each pass computes own K/V; cross-decoder reads Pass 2 only | First 700B controlled proof of **parameter efficiency + structural self-regularization + agentic token efficiency** |
| **[Looped DeepSeek-V4.1](../../docs/looped-deepseek-v4.1.md) Route A** (`v4.1`) | Open-source community (Dec 2026) | **552B MoE** (`16B`/`8B` active; asymmetric CED + mHC) | **Decoder middle `L24–L35`**, $T=2/3$ | **100% frozen base**, **`31.5M` (`0.0057%`)** gated workspace + LoRA adapters | Reads single `L20` global KV (zero extra global KV); per-pass 128-tok SWA | Ultra-low-budget (`<$50` single-GPU) non-invasive retrofit; preserves DSpark draft heads |
| **Looped CED** (`arXiv:2611.13378`) | UCSD / Tsinghua / NJU (Nov 2026) | 90M–340M quality; 552B serving | **Encoder `L2–L19`**, $T=4/8$ | Fully tied pretraining + stochastic depth for fixed-point convergence | **Last-Round KV Sharing** (`36.8×` global KV reduction at `T=8`) | Eliminates linear KV growth for deep encoder loops (directly composable with MiMiMo if scaled to $T>2$) |
| **GLM-5.4** (Z.ai, Nov 2026) | Z.ai (Nov 2026) | Frontier flagship retrofit | Gated 28-layer middle block, $T=2$ | Continued training of gated two-pass block on GLM-5 | Publisher-disclosed cache optimization | Industrial gated checkpoint conversion route |
| **Foil** (`2609.35751`) & **Tying-the-Loop** (`2606.16825`) | Academia (Jun/Sep 2026) | Smaller MoEs from scratch | Cross-layer / looped MoE | Pioneered tying experts while untying attention & routers | Per-pass attention | Precursors validated at 700B by MiMiMo — which also exposes the pretrained vs from-scratch split |
| **Universal YOCO** (`2604.01220`) | Academia (Apr 2026) | Smaller YOCO models | Looped self-decoder | Fully tied self-decoder; cross-decoder reads final pass | Cross-decoder reads final pass | Closest architectural predecessor cited directly in §6 |

---

<a id="sec-limitations"></a>

## 11. Limitations, Unmeasured Quantities & Actionable Engineering Takeaways

### What the Paper Does NOT Measure or Prove

1. **No inference latency, throughput (TTFT/TPOT), or long-context KV memory benchmarks:** Only training step time for `Model loop` (`~1.7×` Vanilla) is reported. Pass 1 computes its own K/V for `L11` and `L23` (two extra global KV caches at 512K context), and real-world serving cost per rollout is unmeasured.
2. **Vanilla comparisons are equal-token, not equal-FLOPs:** Deepened models spend `~1.5×` layer executions (`~1.7×` step time) per token. The setting specifically models the **data-constrained regime** where high-quality trajectories are fixed and must be repeated.
3. **Fixed $T=2$ only:** No $T>2$ test-time depth extrapolation, no adaptive per-token halting, and no RL post-training.
4. **No statistical confidence intervals on agent benchmarks:** With 113–600 tasks per suite, the `0.5–2.5 pp` spread between `Expert-tied loop` and `Upcycling` across the three suites should be read as statistical parity ("matches upcycling"), as the authors themselves carefully phrase it.
5. **No public code or checkpoints in v1:** Neither HySparse2-700B nor MiMiMo weights/harness code are released with `arXiv:2612.13385v1`.

### Four Transferable Engineering Takeaways (Derived Analysis)

1. **The MoE Retrofitting Sweet Spot — "Tie the Experts, Untie the Control Plane":** When deepening a pretrained sparse MoE, avoid duplicating experts (`Depth upcycling` bloats memory by `38%+` and overfits under heavy training), and avoid rigid `100%` tying (`Model loop` leaves `+6.8 pp` DeepSWE on the table). Copying only the `<1%` attention/router/norm/shared-expert control plane unlocks pass specialization while preserving nearly all weight-tying regularization.
2. **Use Looping as a Structural Regularizer Whenever High-Value Data Must Repeat ($\ge 3$–$4\times$):** In scarce agentic SFT or repeated high-quality CPT, weight-tied depth curbs memorization without sacrificing model capacity.
3. **YOCO / HySparse / Asymmetric CED Architectures Are Natural Hosts for Self-Decoder Loops:** Placing the loop before the cross-decoder keeps the entire second half single-pass; combining MiMiMo's expert-tied self-decoder with **Looped CED's Last-Round KV Sharing** (`arXiv:2611.13378`) is an obvious path if scaling to $T \ge 3$.
4. **Watch Initialization When Pretraining Expert-Tied Loops From Scratch:** Independent random initialization of per-pass non-expert weights caused `Expert-tied loop` to lag `Model loop` from scratch (Table E.3). Start from full sharing or tied initialization before relaxing per-pass control weights.

---

<a id="sec-faq"></a>

## 12. Common Misreadings, FAQ & Glossary

- **Q1: Isn't MiMiMo only beating Vanilla because it executes 1.5× more layers?**  
  **A:** No. `Depth upcycling` and the `18-layer model` execute the exact same `69`/`18` layers at identical FLOPs, yet under heavier repeated training (`6.9×` readings) they overfit catastrophically (`+0.020` and `+0.106` *worse* than Vanilla on validation), whereas all three looped models retain strong gains (`-0.060` in CPT; `-0.020` to `-0.053` from scratch).
- **Q2: Why is MiMiMo's SFT training loss *higher* than Vanilla's (`0.347` vs `0.333`)? Is it underfitting?**  
  **A:** No. Before ~46B tokens (while samples are mostly fresh) — and throughout a zero-repetition 1-epoch SFT control (Appendix D) — the loop's training loss stays *below* Vanilla's. The crossover happens strictly because Vanilla memorizes `4–8×` repeated trajectories (`+0.029` seen-sample gap) while MiMiMo generalizes (`-0.089` unseen-sample gain, Fig. 6a).
- **Q3: Could the `-11%` to `-36%` token reduction simply come from Vanilla timing out on tasks it fails?**  
  **A:** Figure 9(c) explicitly controls for this: restricted strictly to tasks *solved by both models* (`n = 47, 170, 98`), MiMiMo's passing rollouts still generate `32%`, `14%`, and `38%` fewer tokens.

### Glossary

- **MiMiMo:** HySparse2 (708.9B MoE) equipped with an **Expert-Tied Loop** over self-decoder layers `L2–L23` (`47 → 69` executions, `+0.74%` params).
- **HySparse2:** Base hybrid-sparse architecture (`arXiv:2609.26368`) pairing a sliding-window/global self-decoder (`L0–L23`) with a KV-bridging/KV-reusing cross-decoder (`L24–L46`).
- **Expert-tied loop:** Block-level loop (`L2..L23 → L2..L23`) tying only the 384 routed experts (`98%` of block params) while giving each pass its own attention, router, shared expert, latent projections, norms, and mHC mixing weights.
- **Model loop vs Layer loop:** `Cycle` order (`L2..L23, L2..L23`) vs `Sequence` order (`L2,L2, L3,L3, ...`), both with `100%` weight sharing (`+0%` params).
- **Depth upcycling:** Copying pretrained layers `L2–L23` (including all experts, `+38.2%` params) into untied weights for the second pass.
- **Validation vs Held-out sets:** `Validation` (`8555` trajectories) comes from `157` *in-mixture* training sources (unseen, deduplicated, grouped by repetition count); `Held-out` (`5047` trajectories) comes from `36` *out-of-mixture* sources built by a separate pipeline.

---

<a id="sec-references"></a>

## 13. Paper Figure Index & Primary References

| Paper Figure / Table | Summary | PDF Page | Local Asset & Section |
|---|---|---|---|
| **Figure 1** | 700B SFT overview (parameter, regularization & token efficiency) | p. 1 | §1 · [`fig1_overview.png`](figures/fig1_overview.png) |
| **Figure 2** | MiMiMo architecture & 5-model execution/sharing taxonomy | p. 3 | §4 · [`fig2_variants.png`](figures/fig2_variants.png) |
| **Figure 3** | Three loops in 700B SFT (val, held-out, DeepSWE) | p. 5 | §4 · [`fig3_sharing.png`](figures/fig3_sharing.png) |
| **Figure 4** | Three loops in 24B 12-layer continued pretraining | p. 5 | §4 · [`fig4_design12.png`](figures/fig4_design12.png) |
| **Figure 5** | Expert-tied loop vs depth upcycling in 700B SFT | p. 6 | §6 · [`fig5_match.png`](figures/fig5_match.png) |
| **Figure 6** | Seen vs unseen probe & repetition-stratified gains (SFT) | p. 7 | §7.1 · [`fig6_marks.png`](figures/fig6_marks.png) |
| **Figure 7** | 24B CPT: loop overtakes upcycling; expert weight drift (`5.2%` vs `79%`) | p. 8 | §7.2 · [`fig7_heavy.png`](figures/fig7_heavy.png) |
| **Figure 8** | 24B from-scratch run & 3-regime end-of-training summary | p. 8 | §7.2 · [`fig8_scratch.png`](figures/fig8_scratch.png) |
| **Figure 9** | Generated tokens, requests, and matched-solved passing tokens | p. 9 | §8 · [`fig9_rollout.png`](figures/fig9_rollout.png) |
| **Figure A.1** | MiMiMo unrolled 69-layer execution & per-layer anatomy | p. 14 | §5 · [`figA1_arch_full.png`](figures/figA1_arch_full.png) |
| **Tables E.1–E.3** | Full checkpoint tables (700B SFT, 24B CPT, 24B from-scratch) | pp. 17–18 | §9 (full verified transcription) |

### Key Primary Citations

1. **Primary paper:** Boyi Zeng, Jianyu Wei, Bo Yang, Zekang Li, Shijie Cao, Zhouhan Lin, Fuli Luo. *Scaling Looped Language Models: Regularization and Efficiency in Depth*. [`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), Dec 2026.
2. **Base architecture:** *HySparse2: Hybrid Sparse Attention with Two-Level KV Sharing* (`arXiv:2609.26368`, 2026).
3. **Closest loop precursors:** *Universal YOCO* (`arXiv:2604.01220`), *Tying the Loop* (`arXiv:2606.16825`), *Foil* (`arXiv:2609.35751`), *Loop the Loopies!* (`arXiv:2607.16051`), *SMELT* (`arXiv:2609.01343`), *UpLoop* (`arXiv:2610.25004`), *Looped CED* (`arXiv:2611.13378`).

---

<p align="center"><a href="MiMiMo-Deep-Dive.zh.md">阅读简体中文完整版 →</a> · <a href="../README.md">Back to Deep Dives Catalog</a> · <a href="../../README.md">Back to Atlas Home</a></p>
