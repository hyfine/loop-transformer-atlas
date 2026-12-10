<p align="center"><a href="Looped-DeepSeek-V4.1-Deep-Dive.zh.md">简体中文</a> · <b>English</b> · <a href="../README.md">Deep Dives Catalog</a> · <a href="../../README.md">Loop Transformer Atlas Home</a></p>

# Looped DeepSeek-V4.1 Technical Deep Dive: Two Orthogonal Routes on a 552B Asymmetric CED Architecture

> **Document Scope & Evidence Discipline**
> - **Coverage:** Synthesizes all primary public blogs, papers, source code, weight cards, and independent audit reports (as of Dec 2026) on adding **Recurrent Depth** to the **552B DeepSeek-V4.1-Flash** asymmetric Causal Encoder–Decoder (CED) architecture (`arXiv:2609.19969`).
> - **Atlas Placement:** Primary families `F07 · Retrofitting` (Route A) and `F08 · Inference Efficiency & Serving` (Route B) | Lenses: `D · Convert a checkpoint` & `E · Run loops efficiently`.
> - **Figures & Provenance:** Includes a bespoke 40-layer two-route SVG architecture diagram plus 3 original figures extracted directly from `Looped CED` ([`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378), PDF pp. 2, 8, 10; see [`figures/SOURCES.md`](figures/SOURCES.md)).
> - **Evidence Caution:** **Route A** (`v4.1`) releases real weights running on 552B `DeepSeek-V4.1-Flash-1017`, but its 6-way full-precision 64k benchmark slice has `n = 53` tasks (inside statistical noise vs stock). **Route B** (`Looped CED`) runs language-modeling quality ablations on `90M–340M` dense CEDs, while its 552B `4×GB200` / `8×H200` experiments measure **serving memory, concurrency, and throughput** (using unlooped/dummy weights), not 552B looped pretraining quality.

---

## Table of Contents

1. [Overview: Two Orthogonal Routes on One 552B Backbone](#sec-overview)
2. [Why the 40-Layer DeepSeek-V4.1-Flash Backbone Dictates Loop Placement](#sec-base-arch)
3. [Route A: Frozen-Base Decoder Middle-Block Retrofit (`v4.1`)](#sec-route-a)
4. [Route A Training: Single-GPU `<$50` Recipe & Two-Donor Graft](#sec-route-a-train)
5. [Route A Serving: `LoopCD-Hidden`, `vLLM` Full Decode CUDA Graphs & Edge Engines](#sec-route-a-infer)
6. [Route A Evaluation: Gains, 1.75-Bit Mac Rescue & Independent Audit Boundaries](#sec-route-a-eval)
7. [Route B: Native Encoder `Looped CED` (`arXiv:2611.13378`) & Zero-Growth KV Cache](#sec-route-b)
8. [Route A vs Route B: Why One Loops the Decoder and the Other Loops the Encoder](#sec-compare-ab)
9. [Atlas Taxonomy & Cross-Model Comparison (vs MiMiMo, GLM-5.4, SenseNova-Loop, Dory, Ouro, MoLT)](#sec-taxonomy)
10. [Engineering Takeaways & Primary References](#sec-references)

---

<a id="sec-overview"></a>

## 1. Overview: Two Orthogonal Routes on One 552B Backbone

In November–December 2026, applying recurrent depth to the 552B **DeepSeek-V4.1-Flash** architecture bifurcated into two cleanly orthogonal engineering and research routes:

| Dimension | Route A: Community Retrofit (`Looped DeepSeek-V4.1 v4.1`) | Route B: Systems–Architecture Co-Design (`Looped CED`) |
|---|---|---|
| **Authors / Teams** | Jason Titus (open-source) & `sushi` / `libosmos` / `TensorFold` contributors | Jiaqi Leng, Minshen Zhang, Hao Zhang, et al. (UCSD / Tsinghua / Nanjing Univ.) |
| **Public Timeline** | 2026-12-01 (`R5-A`) → 2026-12-04 (`v4.1` open-channel) → 2026-12-05 audit | 2026-11-09 (arXiv preprint) |
| **Weight Strategy** | **100% frozen base** + **`~31.5M` (`0.0057%`)** plug-and-play adapter | **From-scratch pretraining + serving co-design**: stochastic depth + last-round KV |
| **Loop Placement** | **Decoder middle 12 layers (`L24–L35`)**, light Coda (`L36–37`), frozen `L38–39` | **Encoder core 18 layers (`L2–L19`)**, covering all 3 encoder global KV sources (`L2/L8/L14`) |
| **Core Problem Solved** | Ultra-low-cost (`<$50` single-GPU) retrofit of a 552B model; rescue `1.75-bit` Mac reasoning | Eliminate linear global KV blowup across loop rounds (`36.8×` smaller global KV at `T=8`) |
| **Primary Sources** | [Blog](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) · [HF Weights](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) · [Eval Kit](https://github.com/jasontitus/dsv41-loop-eval) · [Trainer/vLLM](https://github.com/jasontitus/mlx-stq-trainer) · [Audit](https://github.com/jasontitus/mlx-stq-trainer/blob/main/docs/REVIEW_2026-12-05.md) | [`arXiv:2611.13378`](https://arxiv.org/abs/2611.13378) (*Looping Deeper Without Growing the KV Cache*) |
| **Inference Ecosystem** | `vLLM` (Full Decode CUDA Graphs), Apple Silicon `sushi` ([PR #280](https://github.com/beamivalice/sushi/pull/280)), AMD Strix Halo `libosmos`, 2× DGX Spark `TensorFold` | `SGLang` (`sglang ced loop` plugin benchmarked on `4×GB200 TP4` & `8×H200 TP8`) |

---

<a id="sec-base-arch"></a>

## 2. Why the 40-Layer DeepSeek-V4.1-Flash Backbone Dictates Loop Placement

**DeepSeek-V4.1-Flash** ([`arXiv:2609.19969`](https://huggingface.co/papers/2609.19969), checkpoint `deepseek-ai/DeepSeek-V4.1-Flash-1017`) is a 40-layer (`L0–L39`, $D = 5120$) MoE model (**552B total / 16B active in decode / 8B active in prefill**, 384-choose-6 routed experts + shared expert) with four hard architectural constraints that govern where and how a loop can attach:

1. **Asymmetric Causal Encoder–Decoder (CED) & Global KV Sources:**
   - **Encoder (`L0–L19`):** `L0–L1` use 128-token sliding-window attention (SWA) only; **`L2`, `L8`, `L14`** are three **CSA2 Full (ratio 2)** global KV source layers serving groups `L2–7`, `L8–13`, and `L14–19` ($3 \times 0.5 = 1.5$ compressed global KV entries/token).
   - **Boundary (`L20`):** The fourth **CSA2 Full (ratio 1)** global KV source, projecting the encoder's output into the **sole shared Decoder Global KV** (`main KV`, `index K`, and sparse candidate pools) read by all downstream layers `L21–L39`.
   - **Decoder (`L21–L39`):** Pure global KV consumers (`is_kv_source = False`) — they **read `L20` global KV and never write new global KV**. Each layer keeps only a 128-token local SWA ring buffer; **`L24`, `L28`, `L32`, `L36`** are **CSA2 Reindex** layers that re-query `L20`'s `index K` to pick fresh Top-K sparse positions, while intervening layers reuse the latest Top-K.
   - Total resident global KV is just `2.5` compressed entries/token (`~890 B/tok` theoretical FP4; `1,630 B/tok` measured in SGLang FP8+BF16 RoPE+FP4 index), and **Prefill skips `L21–L39` entirely** (except filling the final 128-token SWA window).
2. **Single-Pass Manifold-Constrained Hyper-Connections (4-Stream mHC):**
   - Hidden state is `[T, hc=4, D=5120]` mixed via 20-step Sinkhorn-constrained `4×4` matrices, with deferred `pre_mix` fusion (`mhc_shifted_post_pre`). Jumping across a loop boundary requires explicitly materializing all 4 streams and aligning `pre_mix`.
3. **Engram External N-Gram Memory (`L1` and `L14`):**
   - `~189 GiB` external lookup tables (typically CPU/NVMe offloaded). Looping the encoder passes `L14` (lookup once on round 1, gate each round); looping `L24–35` avoids Engram completely.
4. **Native 3-Layer Speculative Draft Head (`DSpark`, `L40–L42`):**
   - Taps the arithmetic mean `h.mean(dim=2)` entering **`L37`, `L38`, `L39`**. Keeping `L38–L39` frozen is decisive for retaining native `1.5×` DSpark speculative acceleration for free.

![Architecture comparison: DeepSeek-V4.1-Flash 40-layer asymmetric CED backbone with Route A (v4.1 Decoder Retrofit) and Route B (Encoder Looped CED)](figures/deepseek_v41_two_routes.svg)
> **Figure Source & Reading Guide:** Dedicated Atlas architecture schematic (`figures/deepseek_v41_two_routes.svg`) synthesizing DeepSeek-V4.1-Flash (`arXiv:2609.19969`), Route A (`v41-000060`), and Route B (`arXiv:2611.13378`).  
> - **Left `(a)`:** Exact 40-layer CED layout (`L0–L19` Encoder, `L20` KV Boundary, `L21–L39` Decoder).  
> - **Middle (Route A):** Freezes `L0–L23` and `L38–L39`; loops `L24–L35` (`T = 2/3`) via 4-stream `WorkspaceEntry`, 8-site Stem LoRA, isolated 128-tok SWA, and `LoopCD-Hidden`.  
> - **Right (Route B):** Loops Encoder `L2–L19` (`T = 4/8`), iteratively refining `L2/L8/L14` KV sources and overwriting with **Last-Round KV Sharing** (`36.8×` smaller global KV).

---

<a id="sec-route-a"></a>

## 3. Route A: Frozen-Base Decoder Middle-Block Retrofit (`v4.1`)

Jason Titus's **`v41-000060` (Open-Channel `v4.1`)** keeps **100% of the 552B base weights frozen** and attaches **`31.48M` trainable parameters (`0.0057%`, ~63 MB BF16 / 126 MiB FP32, 428 tensors)**, guaranteeing bit-identical parity at `T = 1` and zero global KV growth at `T = 2/3`.

### 3.1 Layer-by-Layer Roles

| Layer Span | Count | Role in `v41-000060` | LoRA / Edits | Executions | Engineering Rationale |
|---|---:|---|---|---:|---|
| **`L0–L20`** | 21 | Frozen Encoder | None (100% frozen) | 1 | Produces single `L20` global KV; offline Boundary-20 precomputation (`40 KB/tok`) cuts >50% training compute |
| **`L21–L23`** | 3 | Frozen Prelude | None (100% frozen) | 1 | Disables `defer_finalize` at `L23` to materialize 4-stream mHC anchor `(a, anchor_pre)` |
| **`L24–L35`** | 12 | **Recurrent Core** | Core LoRA (`r=16, scale=2.0`) **only on `p ≥ 1`** | **`T` (2 or 3)** | Zero new global KV written; contains **`L24/L28/L32` CSA2 Reindex** groups that re-select Top-512 positions from `L20` each pass; `p=0` has zero LoRA (bit-exact base) |
| **`L36–L37`** | 2 | Adapted Coda | Coda LoRA (`r=16, scale=2.0`) **only when `T > 1`** | 1 | Absorbs post-loop distribution shift; `L36` is the final CSA2 Reindex layer |
| **`L38–L39` + Head** | 2 + Head | **Frozen Readout (`v4.1` fix)** | **None (100% frozen)** | 1 | Freezing `L38–39` eliminated low-bit `</think>` non-termination loops (`0/37`) and preserved native `DSpark` (`1.50×–1.58×` speedup) |

### 3.2 Exact Mechanisms & Equations

1. **`WorkspaceEntry` (4-Stream mHC State Injection, FP32 internal, $\varepsilon = 10^{-6}$):**
   $$
   n_s = \frac{s_{p-1}}{\operatorname{rms}(s_{p-1})}, \quad
   n_a = \frac{a}{\operatorname{rms}(a)}, \quad
   \hat{s} = n_s \cdot \frac{\operatorname{rms}(a)}{\operatorname{rms}(n_s)}, \quad
   \Delta = \bigl([n_s, n_a]\, A_p\bigr) B_p
   $$
   $$
   x_p = a + \tanh(g_{s,p}) \odot (\hat{s} - a) + g_{m,p} \odot \Delta
   $$
   - `A_p: 10240 → 128`, `B_p: 128 → 5120` (`2.01M` params/pass; two slots `p=1, p=2` = `4.01M` params; `p ≥ 3` reuses slot 2).
   - **Zero-init identity:** `gs = gm = 0` at step 0 guarantees bit-identical `T=2` equivalence while keeping $\partial \mathcal{L}/\partial g_s \neq 0$.
   - **`v4.1` Open-Channel breakthrough:** Earlier `R5-A@300` stalled with `tanh(gs)` at just **`0.6%`** (nearly closed). `v4.1` uses **stream-tied convex gates** (`gs ≥ 0`) plus warm-starting (`min_gs = 0.05`), lifting cross-pass state transfer **>11×** (`p1`: `6.90%` mean / `10.68%` peak; `p2`: `3.72%` mean / `5.65%` peak).
2. **8-Site Stem LoRA (1.96M/layer × 14 layers = 27.47M; 384 routed experts 100% frozen):**
   - Targets only MLA projections (`wq_a`, `wkv`, `wq_b`), grouped attention output (`wo_a[g0..g7]`, `wo_b`), and always-active dense shared expert (`shared_experts.{w1, w3, w2}`).
3. **Per-Pass Isolated 128-Token SWA Cache + Dynamic Reindexing:**
   - Each pass `p ≥ 1` owns an isolated `DeepseekV4SWACache` (`~0.8 MB` per concurrent sequence across 12 layers), preventing cross-pass SWA corruption while allowing `L24/L28/L32` to re-run the CSA2 Indexer on `L20` with refined queries (unlike GLM-5.4, which reuses round-1 sparse indices).

---

<a id="sec-route-a-train"></a>

## 4. Route A Training: Single-GPU `<$50` Recipe & Two-Donor Graft

- **System cost reductions:** (1) Offline Boundary-20 precomputation (`L0–L20` cached at `40 KB/tok`), skipping >50% forward work and Engram lookups; (2) fused 4-bit MLX `mx.gather_qmm` streaming over frozen `MXFP4` routed experts (`95×` faster than naive path; total cost `~$44` for 300-step `R5-A`, `~$22` for 60-step `v4.1`); (3) **Detached Chunked-Head (`chunk = 512`)** with immediate deletion of Pass-0 / Pass-(T-1) Coda activations (`15%–25%` peak VRAM savings at `24k` sequence length).
- **Two-Donor Graft (`V41_RECIPE.md`):** Initializes `L24–35` Core LoRA + `L36–37` Coda LoRA from `r5a-000300` (dropping `L38–39`), grafts open-channel `WorkspaceEntry` from `v4_clean180/step-000045` (`min_gs = 0.05`), and fine-tunes 60 steps with:
  - **Dual Progressive Margin** (`m_d1 = 0.05`, `m_prev = 0.025`, 65% `T=3` / 35% `T=2` steps) evaluated at **sequence-mean** level (avoiding the per-token hinge bug where easy syntax tokens cause entropy collapse);
  - **Top-128 Teacher KL** (`λ = 0.1`, free teacher from zero-LoRA Pass 0);
  - **Partial-Span Anchor Dropout (`35%`)** & **CoT Clause Elision (`35%` prob, `20%` span)** forcing internal state reliance;
  - **Grouped LR:** `gate_lr_mult = 25×`, `gm_lr_mult = 12×`, `lora_lr = 1.5e-5`.

---

<a id="sec-route-a-infer"></a>

## 5. Route A Serving: `LoopCD-Hidden`, `vLLM` CUDA Graphs & Cross-Engine Ecosystem

1. **`LoopCD-Hidden` (adapted from Apple's `LoopCD`, [`arXiv:2610.02185`](https://arxiv.org/abs/2610.02185)):** Extrapolates directly in the 4-stream hidden state space *before* `L36` with per-`(token, stream)` RMS norm matching ($\omega = 0.3$, `ref = prev`):
   $$
   s_{\text{pushed}} = s_{T-1} + \omega\,(s_{T-1} - s_{\text{ref}}), \qquad
   s_{\text{out}} = s_{\text{pushed}} \cdot \frac{\operatorname{rms}(s_{T-1})}{\operatorname{rms}(s_{\text{pushed}})}
   $$
   **Zero extra layers, zero extra LM-head projections, zero extra KV memory.**
2. **`vLLM` Full Decode CUDA Graphs (`dsv41_loop` zero-fork plugin):** Pre-registers static `pass_swa_caches`, removes CPU sync flags, and runs `--compilation-config '{"mode":0,"cudagraph_mode":"FULL_DECODE_ONLY"}'` + fused BF16 `addmm` LoRA (`52 → 13` kernels/layer). On `4× RTX PRO 6000 Blackwell 96GB`: `batch=1, T=2` jumps **`5.7 → 57.6 tok/s` (`10.1×`)**; `c=36` jumps **`126.1 → 506.6 tok/s` (`4.0×`, retaining `67%` of stock `760.4 tok/s`)**; `4× H200` reaches `685–1,136 tok/s`.
3. **Cross-Engine Portability (`sushi-dsv41-loop-v1`):** One 63 MB adapter runs across **`vLLM` (CUDA)**, **Apple Silicon `sushi` (`STQ-1.75bpw`, ~22–24 tok/s on M5 Max)**, **AMD Strix Halo `libosmos` (`DSpark` intact: `T=2` `11.3 → 16.9 tok/s` = `1.50×`, `T=3` `8.6 → 13.6 tok/s` = `1.58×`, bit-identical)**, and **2× DGX Spark `TensorFold` (48–52 tok/s)**.

---

<a id="sec-route-a-eval"></a>

## 6. Route A Evaluation: Highlights & Independent Audit Boundaries

### 6.1 Full-Precision `vLLM` 6-Arm Ablation (`LiveCodeBench v6`, `lcb53` = 45 Hard + 8 Med)

| Arm (`temp=1.0, top_p=1.0, seed=42`) | `lcb53` (32k) | `hard45` (32k) | **`lcb53` (64k)** | **`hard45` (64k)** | **`hard20_disjoint` (64k)** | **Mean / Median Tok (64k)** |
|---|---:|---:|---:|---:|---:|---:|
| 1. Stock Base (`T=1`, no LoRA) | `79.2%` (42/53) | `75.6%` (34/45) | `88.7%` (47/53) | `86.7%` (39/45) | `80.0%` (16/20) | `18,121` / `16,413` |
| 2. `1-Pass Same-LoRA` (`T=1`, `v4.1` LoRA) | `75.5%` (40/53) | `71.1%` (32/45) | `84.9%` (45/53) | `82.2%` (37/45) | `80.0%` (16/20) | `14,852` / `10,752` |
| 3. `Anchor-Only` (`T=2`, `gs=0`, no loopback) | `77.4%` (41/53) | `73.3%` (33/45) | `83.0%` (44/53) | `80.0%` (36/45) | `80.0%` (16/20) | `15,416` / `12,030` |
| 4. Legacy `R5-A@300` (`T=2`) | `79.2%` (42/53) | `75.6%` (34/45) | `81.1%` (43/53) | `77.8%` (35/45) | `80.0%` (16/20) | `14,086` / `11,434` |
| 5. `v4.1` (`v41-000060`, `T=2, ω=0.0`) | `81.1%` (43/53) | `77.8%` (35/45) | `86.8%` (46/53) | `84.4%` (38/45) | `85.0%` (17/20) | `14,350` / `12,195` |
| 6. `v4.1` (`v41-000060`, `T=3 + LoopCD ω=0.3`) | **`84.9%` (45/53)** | **`82.2%` (37/45)** | **`90.6%` (48/53)** | **`88.9%` (40/45)** | **`90.0%` (18/20)** | **`14,014` / `10,282` (`-37.4%` med)** |

### 6.2 Rescuing `1.75-Bit` Local Mac Long-Chain Reasoning (`all33`, 32k Cap)

Compressing 552B experts `9.1×` to `1.75 bpw` (`STQ-1.75bpw`, `~111 GB`) causes quantization drift over `20k+`-token proofs, crashing `all33` from `75.8%` to `57.6%` (`1/4` on 20k+ hard problems). Attaching the cloud-trained MXFP4 loop adapter + `LoopCD-Hidden (ω=0.3)` recovers full cloud accuracy (**`57.6% → 75.8%`, `+18.2 pts`; `4/4` on 20k+ problems, `0` timeouts**). Independently reproduced by `@beamivalice` (`sushi 1.8.1`, AtCoder `abc392_d`: `-43.3%` reasoning chars, `103.4s → 66.0s` = `-36.2%` wall time, `42/42` tests passing).

### 6.3 Independent Audit Boundaries (`REVIEW_2026-12-05.md`)

1. **Full-precision `lcb53` vs Stock is not statistically significant at `n=53`:** `48/53` vs `47/53` at 64k has Fisher exact $p = 1.0$ (`45/53` vs `42/53` at 32k: $p = 0.61$); `T=3` and `ω=0.3` are coupled without crossed cells; Stock 64k ran on `4× RTX PRO 6000` vs `4× H200` for other arms.
2. **Token reduction attribution & wall time:** Compared to `1-Pass Same-LoRA`, `T=3+CD` saves only `-5.6%` mean / `-4.4%` median tokens (most brevity comes from SFT data & CoT Elision), and total 64k batch wall-clock time is `+26%` higher than Stock.
3. **Deprecated `Agentic19` numbers:** Earlier `10/19` vs `3/19` numbers resulted from a harness bug that silently disabled thinking; after PR `#6` fixed native `<｜DSML｜>` tools and thinking mode, Stock scored `16/19` (`84.2%`). Use `v41-000060`, not `R5-A`.

---

<a id="sec-route-b"></a>

## 7. Route B: Native Encoder `Looped CED` (`arXiv:2611.13378`) & Zero-Growth KV Cache

Published on Nov 9, 2026 by Leng et al. (UCSD / Tsinghua / NJU), **Looped CED** addresses the complementary systems-and-architecture question: *if you design and serve a deeply looped DeepSeek-V4.1-Flash (`T = 4–8`), where must the loop live so quality scales over long context without blowing up HBM KV memory?*

![Looped CED Figure 1: Where and how to loop a Causal Encoder-Decoder and resident global KV per token](figures/fig1_looped_ced_overview.png)
> **Source & Reading Guide:** Original **Figure 1** from Leng et al., *Looping Deeper Without Growing the KV Cache* ([`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378), PDF p. 2).  
> - **(a) Loop placement:** Encoder looping repeats layers before the CED boundary (putting `T` rounds on the prefill path, while iteratively refining global KV sources); decoder looping skips prefill but only re-reads static global KV.  
> - **(b) Resident global KV:** Combining CED cross-layer sharing with **last-round KV sharing** shrinks resident global KV to `n_s + 1 = 2` layers (**`20×`** less than dense per-round and **`6×`** less than dense last-round in the 12-layer model; **`36.8×`** less in 40-layer DeepSeek-V4.1-Flash at `T = 8`).

### 7.1 Controlled Quality Ablations (90M–340M Dense CED, 2048 Context)

- **Why the loop MUST be in the Encoder (`L2–L19` in 552B):** On 150M 12-layer CED (6B tokens, FineWeb-Edu), encoder looping (`L2–5`) achieves **`0.8468` BPB** (`+0.0248` gain, recovering **`86%–93%`** of dense loop gain at `1/6` global KV; at 29.6B tokens DCLM CORE rises `19.09 → 21.63`, **`+2.54 pts`**). Decoder looping (`L7–10`) recovers only **`28%–38%`** of the gain (`0.8648` BPB), and SWA-only encoder looping degrades beyond the 128-token local window. **Rule:** effective long-context recurrence must iteratively refine global KV sources.
- **Stochastic-Depth Training → Lossless Last-Round KV Sharing:** Sampling loop count from a Poisson distribution ($\bar{r} = 8$, truncated BPTT over final 4 rounds) drives the encoder toward a **contractive fixed point**, making last-round KV overwrite nearly lossless (`ΔBPB = -0.0002` to `0.0000`). Fixed-depth `T = 8` training fails catastrophically under last-round KV sharing (`+0.0317` BPB regression).

### 7.2 552B DeepSeek-V4.1-Flash Production Serving (`SGLang`, `4×GB200 TP4` & `8×H200 TP8`)

![Looped CED Figure 4: Serving looped DeepSeek-V4.1-Flash on 4xGB200 — last-round KV vs per-round KV](figures/fig4_deepseek_v41_gb200.png)
> **Source & Reading Guide:** Original **Figure 4** from Leng et al. ([`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378), PDF p. 8). Benchmarks 40-layer 552B DeepSeek-V4.1-Flash looping `L2–L19` on `4×GB200` (measuring serving cost/capacity, not 552B looped training quality).

![Looped CED Figure 5: Looped CED at interactive speeds and measured GPU-s cost per request across real workloads](figures/fig5_looped_ced_workloads.png)
> **Source & Reading Guide:** Original **Figure 5** from Leng et al. ([`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378), PDF p. 10). Shows throughput vs p90 per-user decode speed on `4×GB200` (a) and `8×H200` (b), plus GPU-seconds per request vs unlooped CED across four traces (c): on decode-heavy reasoning (`2K→4K`), encoder looping (`3.7×`) ties decoder looping (`3.7×`), whereas on prompt-heavy long documents (`100K→1K`), encoder looping pays a prefill premium (`4.7×` vs `2.8×`), reducible via **asymmetric depth (`T_p = 4, T_d = 8`)** which retains `>99%` of 8-round validation gain while halving the GB200 prefill multiplier (`5.1× → 2.7×`).

| Metric (`T = 8`, `4×GB200`, `SGLang`) | Per-Layer + Per-Round KV | CED + Per-Round KV | **Looped CED (Last-Round KV)** | Advantage |
|---|---:|---:|---:|---|
| **Global KV / token** | `60.0 KB` | `8.5 KB` | **`1.6 KB`** | **`36.8×` smaller** (`5.2×` vs CED per-round) |
| **Node usable KV pool** | `0.13 M` tok | `0.98 M` tok | **`5.11 M` tok** | **`39×` larger** (matches unlooped CED) |
| **8K in / 1K out throughput** | `50.9 tok/s/GPU` | `142.5 tok/s/GPU` | **`185.1 tok/s/GPU`** | **`3.6×`** (`5.0×` on ShareGPT) |
| **32K HBM-saturated decode** | — | `289.3 tok/s/GPU` | **`818.5 tok/s/GPU`** | **`2.8×`** |
| **128K concurrency & throughput** | **OOM (0 req)** | max 7 req | **`199.2 tok/s/GPU` (38 req)** | **OOM → 38 req** (`16.5×` throughput at `T=4`) |
| **Multi-turn agent median TTFT (`c=512`)** | — | `345.1 s` | **`11.6 s`** | **`29.7×` lower latency** |

---

<a id="sec-compare-ab"></a>

## 8. Route A vs Route B: Why Opposite Loop Placements Are Both Optimal in Their Regimes

| Axis | Route A: `v4.1` Decoder Retrofit | Route B: `Looped CED` (`2611.13378`) |
|---|---|---|
| **Starting constraint** | Frozen 552B checkpoint; `<$50` single-GPU budget | From-scratch pretraining; deep loops (`T=4–8`) at 128K+ |
| **Loop span (% of 40 layers)** | `L24–L35` (`12/40 = 30%`) | `L2–L19` (`18/40 = 45%`) |
| **Global KV behavior** | Read-only `L20` KV + dynamic CSA2 Reindex (`L24/28/32`) | Iteratively rewrites `L2/L8/L14/L20`; overwrites with final round |
| **Prefill latency impact** | Virtually unchanged (decoder skipped in prefill) | Higher (`5.12×` at `T=8`; halved to `2.72×` with `T_p=4, T_d=8`) |
| **Decode compute scaling** | `T=2`: `+30%` layers; `T=3`: `+60%` layers | `T=2`: `+45%`; `T=4`: `+135%`; `T=8`: `4.15×` layers (`3.95×` latency) |
| **`DSpark` compatibility** | Verified native (`1.50–1.58×`, bit-exact) via frozen `L38–39` | Structurally compatible (`L37–39` untouched; not benchmarked) |

---

<a id="sec-taxonomy"></a>

## 9. Atlas Taxonomy & Cross-Model Comparison

| Model / Scheme | Org & Date | Scale | Weight Origin | Loop Span | Cross-Pass Mechanism & KV Policy |
|---|---|---|---|---|---|
| **Looped DeepSeek-V4.1 (`v4.1`)** | Jason Titus (Dec 2026) | **552B MoE** (`+31.5M`) | Frozen retrofit (`<$50`) | Decoder `L24–35` (`T=2/3`) | 4-stream mHC `WorkspaceEntry` + Stem LoRA + `LoopCD-Hidden`; static `L20` KV + per-pass 128-tok SWA + Reindex |
| **Looped CED (DeepSeek-V4.1)** | Leng et al. (Nov 2026) | **552B** serving / `340M` qual | From-scratch | Encoder `L2–19` (`T=4/8`) | Stochastic-depth fixed point; **Last-Round KV Sharing** (`1.6 KB/tok`, `36.8×` reduction) |
| **[MiMiMo](../2026-12-mimimo/MiMiMo-Deep-Dive.en.md)** | Xiaomi LLM-Core & SJTU (Dec 2026) | **708.9B MoE** (`24B` active) | Full SFT / CPT (`+0.74%`) | Self-Decoder `L2–23` (`T=2`) | **Expert-tied loop** (384 experts tied, attn/router untied); Cross-Decoder reads Pass 2 via HySparse2 KV bridging/reuse |
| **GLM-5.4** | Z.ai (Nov 2026) | 750B-class | Full continued training | Middle `L27–54` (`T=2`) | Token-wise Damp Gate; reuses round-1 sparse MLA KV & indices + pass-2 128-tok SWA |
| **SenseNova-Loop-9B** | SenseNova (Nov 2026) | 9B dense | From-scratch | Middle `[4, 28)` (`T=2`) | 2-stream mHC + 3:1 linear/full attention; 512K context |
| **Dory1.0-4B** | NVIDIA (Nov 2026) | 4B nGPT | From-scratch (6T) | 20-block core (`T=1–4`) | Input re-injection + L2 norm; retains **last-loop KV only** |
| **Ouro / MoLT** | ByteDance / HUST (2025–2026) | 1.4B–3B | From-scratch | Whole stack / U-MoLT | Entropy-regularized exit gate (Ouro) / cross-position KV memory (MoLT) |

---

<a id="sec-references"></a>

## 10. Engineering Takeaways & Primary References

1. **Retrofitting an existing CED checkpoint:** Lock global KV sources (`L0–20`) and final readout layers (`L38–39`) to protect prefill speed, `</think>` termination calibration, and native speculative heads (`DSpark`).
2. **Pretraining a deep-loop CED (`T ≥ 4`):** Loop inside the encoder over global KV sources and train with stochastic depth so last-round KV sharing is lossless.
3. **Always run three causal controls for loop retrofits:** (i) Stock base, (ii) `1-Pass Same-LoRA`, and (iii) `Anchor-Only T=2`, while logging `tanh(gs)` so closed gates cannot masquerade as looping.
4. **Evaluate edge low-bit quantization (`1.75–2.9 bpw`) with `Loop + LoopCD-Hidden`:** A ~63 MB BF16 loop adapter can counteract accumulated quantization drift on long reasoning chains without bloating model footprint.

### Primary Sources

- Jason Titus, *Looped DeepSeek-V4.1* ([blog](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) · [HF weights](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) · [`dsv41-loop-eval`](https://github.com/jasontitus/dsv41-loop-eval) · [`mlx-stq-trainer`](https://github.com/jasontitus/mlx-stq-trainer) · [`REVIEW_2026-12-05.md`](https://github.com/jasontitus/mlx-stq-trainer/blob/main/docs/REVIEW_2026-12-05.md))
- Jiaqi Leng et al., *Looping Deeper Without Growing the KV Cache: Recurrent Depth for Causal Encoder–Decoders* ([`arXiv:2611.13378`](https://arxiv.org/abs/2611.13378))
- DeepSeek-AI, *DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression* ([`arXiv:2609.19969`](https://huggingface.co/papers/2609.19969))
- *Decoding Looped Transformers Better for (Almost) Free (`LoopCD`)* ([`arXiv:2610.02185`](https://arxiv.org/abs/2610.02185))
- Community ports: [`sushi#280`](https://github.com/beamivalice/sushi/pull/280) · [`libosmos`](https://github.com/aiordanescu/libosmos) · [`2x-DGX-Sparks`](https://github.com/Mikehutu/Looped-DeepSeek-v4.1-Flash-2x-DGX-Sparks)

---

<p align="center"><a href="Looped-DeepSeek-V4.1-Deep-Dive.zh.md">阅读简体中文完整版 →</a> · <a href="../README.md">Back to Deep Dives Catalog</a> · <a href="../../README.md">Back to Atlas Home</a></p>
