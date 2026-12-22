<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a></p>

<p align="center"><a href="https://hyfine.github.io/loop-transformer-atlas/"><img width="64" src="assets/mark.svg" alt="Loop Transformer Atlas logo"></a></p>

<p align="center">
  <a href="https://github.com/hyfine/loop-transformer-atlas/actions/workflows/ci.yml"><img src="https://github.com/hyfine/loop-transformer-atlas/actions/workflows/ci.yml/badge.svg" alt="Atlas CI"></a>
  <a href="https://hyfine.github.io/loop-transformer-atlas/"><img src="https://img.shields.io/badge/Live_Atlas-GitHub_Pages-0e7490" alt="Live Interactive Atlas"></a>
  <a href="https://hyfine.github.io/loop-transformer-atlas/#library/all/frontier"><img src="https://img.shields.io/badge/Frontier_Feed-Updated_2026--12--22-d97706" alt="Updated 2026-12-22"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-334155" alt="MIT License"></a>
</p>

# Loop Transformer Atlas

**One set of weights. Several rounds of computation. What does the next pass buy?**

[**Browse the illustrated survey by chapter →**](https://hyfine.github.io/loop-transformer-atlas/#survey/digest) · [Download the workbook](survey/Loop_Transformer_Landscape.xlsx) · [Archive notes](survey/README.md)

**Recommended for desktop reading:** [Read the full illustrated survey in Chinese](survey/Loop_Transformer_Survey_zh_illustrated.md). All chapters, figures and tables are on one GitHub page.

[Terminology, acronyms and algorithm names](docs/glossary.zh.md) — English full names, Chinese explanations and links to the papers, grouped by topic.

**WeChat edition (中文):** [Read the full illustrated article in your browser](https://hyfine.github.io/loop-transformer-atlas/wechat/公众号正文.html) · [Open the original article in WeChat](https://mp.weixin.qq.com/s/Poxa25iG-8ZYJcdpjBVsDg) · [Publication files and artwork](wechat/README.md)

## Paper deep dives · ongoing series

Long-form, evidence-grounded guides on newly released and landmark Looped Transformer models — with original paper figures, verified tables, and explicit boundaries. [**Browse in the web portal →**](https://hyfine.github.io/loop-transformer-atlas/#deep-dives) · [Full catalog](deep-dives/README.md) · [Add a new paper](deep-dives/TEMPLATE.md)

| Date | Model / Paper | Scale & Architecture | Guides | Key Finding |
|---|---|---|---|---|
| **2026-12-08** | **[MiMiMo](deep-dives/2026-12-mimimo/README.md)** · [arXiv:2612.13385v1](https://arxiv.org/abs/2612.13385v1) | Xiaomi LLM-Core & SJTU · **708.9B MoE** (`24B` active, HySparse2) | [English](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.en.md) · [简体中文](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.zh.md) · [10 Paper Figures](deep-dives/2026-12-mimimo/figures/SOURCES.md) | Expert-tied loop over self-decoder `L2–L23` (`+0.74%` params) matches `+38%` depth upcycling on 3 agent benchmarks, self-regularizes under repetition (`-11%` val loss), and cuts generated tokens by `11%–36%`. |
| **2026-12-04** | **[Looped DeepSeek-V4.1](deep-dives/2026-12-looped-deepseek-v4.1/README.md)** · [arXiv:2611.13378](https://arxiv.org/abs/2611.13378) | **552B MoE** (`16B`/`8B` active, asymmetric CED + mHC) | [English](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.en.md) · [简体中文](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md) · [4 Figures](deep-dives/2026-12-looped-deepseek-v4.1/figures/SOURCES.md) | Compares frozen-base decoder middle-block adapter (`31.5M` params, `0.0057%`, `vLLM` CUDA Graphs) vs native encoder `Looped CED` with last-round KV sharing (`36.8×` global KV reduction at `T=8`). |

[![Six loop designs: tied transitions, block vs layer repetition, token routing, gated checkpoint conversion, cross-loop KV memory and latent world-state refinement.](assets/methods.svg)](https://hyfine.github.io/loop-transformer-atlas/#map)

Read the panels as alternatives, not a pipeline: **B** changes *which layers run again*, **C** changes *which tokens run again*, and **E** changes *what the next pass can read*. [Explore the six methods →](https://hyfine.github.io/loop-transformer-atlas/#map)

A looped Transformer reuses a transformation **across depth**. The weights can stay the same while the activations change. This is not an agent repeatedly calling an LLM, and it is not a model writing a longer chain of thought. The [SenseNova-Loop-9B configuration](https://huggingface.co/sensenova/SenseNova-Loop-9B/blob/main/config.json) is a useful first example: **32 distinct layers; 56 layer executions**. The extra 24 executions come from revisiting the middle block, not from storing 24 more layers.

## The illustrated survey: from a repeated layer to an engineering decision

The November 26 survey indexes **376 papers in 13 families**, 17 model/release records and seven articles/reports. The web edition follows the source order; each chapter offers an English or Chinese reading guide, its figure plates, and the complete Chinese source section and tables. The workbook carries the underlying evidence and family tabs.

| In the survey’s order | Read it to answer… |
|---|---|
| [§0 Takeaways](https://hyfine.github.io/loop-transformer-atlas/#survey/digest) → [§1 Design space](https://hyfine.github.io/loop-transformer-atlas/#survey/design) | What repeats? Compare `ABAB` with `AABB`; distinguish storage from executions. |
| [§2 Six historical phases](https://hyfine.github.io/loop-transformer-atlas/#survey/history) → [§3 Family tree & lineage](https://hyfine.github.io/loop-transformer-atlas/#survey/lineage) → [§4 Swimlanes](https://hyfine.github.io/loop-transformer-atlas/#survey/lanes) | When did the question shift from representability to training, then to serving? Which edges mean more than chronology? |
| [§5 Four-layer taxonomy](https://hyfine.github.io/loop-transformer-atlas/#survey/taxonomy) → [§6 Thirteen investigations](https://hyfine.github.io/loop-transformer-atlas/#survey/families) | Model, training, inference, understanding/application: which experiment distinguishes one family from another? Each family has ten suggested papers. |
| [§7 Models & industrial practice](https://hyfine.github.io/loop-transformer-atlas/#survey/industry) → [§8 Trends](https://hyfine.github.io/loop-transformer-atlas/#survey/trends) → [§9 Open questions](https://hyfine.github.io/loop-transformer-atlas/#survey/questions) | Which claims are measured on a fixed checkpoint, at equal step time, or with matched FLOPs/KV? |
| [§10 Engineering decisions](https://hyfine.github.io/loop-transformer-atlas/#survey/decisions) → [§11 Sources](https://hyfine.github.io/loop-transformer-atlas/#survey/sources) → [Glossary](https://hyfine.github.io/loop-transformer-atlas/#survey/glossary) | Which weights may change, what budget is scarce, and what would disprove the claimed benefit? |

**Time-boxed reading:** 5 minutes → §0, §3, §8. 30 minutes → §1, §2, §4, §5, §7. Two hours → follow the full route and cross-check claims against the [130 family readings](survey/reading-list.csv) and [43 recent releases](survey/latest-papers.csv). These lists overlap. Full paper PDFs are linked to their publishers, not hosted here.

## Companion tools

| If you want to… | Start here |
|---|---|
| Understand the idea in ten minutes | [Worked example, history and four controlled comparisons](docs/guide.en.md) |
| See the entire landscape | [Research map](https://hyfine.github.io/loop-transformer-atlas/#map): switch between tree, swimlanes and timeline without losing the selected work. Open the classification key to see which comparison puts a work in each family. |
| See what changed in Nov–Dec 2026 | [Research directions](https://hyfine.github.io/loop-transformer-atlas/#directions): cross-loop memory, checkpoint conversion, KV capacity vs traffic, adaptive allocation, compositional limits, and 700B regularization/safety. Each includes measurements and a proposed next test. |
| Browse post-survey papers & repos | [Post-survey frontier feed](https://hyfine.github.io/loop-transformer-atlas/#library/all/frontier): filter all 42 verified post-Nov-26 papers, surveys, releases, and open-source codebases by `F01–F13` family. |
| Read the original model diagrams in §7.3 | [GLM-5.4](https://hyfine.github.io/loop-transformer-atlas/#models/glm) · [SenseNova-Loop-9B](https://hyfine.github.io/loop-transformer-atlas/#models/sense) · [Dory1.0-4B](https://hyfine.github.io/loop-transformer-atlas/#models/dory) · [Ouro](https://hyfine.github.io/loop-transformer-atlas/#models/ouro) · [MoLT](https://hyfine.github.io/loop-transformer-atlas/#models/molt). Open each original at full size, read the survey’s Chinese notes and captions, and compare the experiments. SenseNova also includes its loop-scaling plot. |
| Follow a representative mechanism | [A · What can sharing do?](https://hyfine.github.io/loop-transformer-atlas/#lab/A) · [B · Build a looped model](https://hyfine.github.io/loop-transformer-atlas/#lab/B) · [C · Choose the depth](https://hyfine.github.io/loop-transformer-atlas/#lab/C) · [D · Convert a checkpoint](https://hyfine.github.io/loop-transformer-atlas/#lab/D) · [E · Run loops efficiently](https://hyfine.github.io/loop-transformer-atlas/#lab/E) · [F · Refine non-text states](https://hyfine.github.io/loop-transformer-atlas/#lab/F) |
| Find a paper, implementation or checkpoint | [Search the library](https://hyfine.github.io/loop-transformer-atlas/#library) · [Primary-source casebook](docs/routes.en.md) · [Per-link visit records](data/visits.csv) |

## Frontier notebook · updated December 22, 2026

Tracking **42 post-survey** papers, releases, surveys, and verified open-source repos since the pinned November 26 snapshot. [**Browse & filter all 42 entries in the web library →**](https://hyfine.github.io/loop-transformer-atlas/#library/all/frontier) · [Structured source (`data/updates.mjs`)](data/updates.mjs)

| Public date | What changed | Why it matters |
|---|---|---|
| Dec 21 | [Post-Training Hybrid Loops (`arXiv:2612.35102v1`)](https://arxiv.org/abs/2612.35102v1) · [OmegaLoop (`arXiv:2612.35519v1`)](https://arxiv.org/abs/2612.35519v1) · [The Depth Tax (`arXiv:2612.35043v1`)](https://arxiv.org/abs/2612.35043v1) | Post-training alone trains gated two-pass middle blocks on 9B/27B hybrid LLMs (`+4.8/+4.7 pp` at 1,024 thinking tokens; `88.3%` at `50%` fewer thinking tokens); `OmegaLoop` unifies CLR residuals + parallel/speculative decoding on a 4.8B MoE; `The Depth Tax` audits exit fairness across 29 languages. |
| Dec 19–20 | [Cover-Text Latent CoT (`arXiv:2612.32448v1`)](https://arxiv.org/abs/2612.32448v1) · [Spectral Overthinking (`arXiv:2612.33405v1`)](https://arxiv.org/abs/2612.33405v1) · [LoopSafeDPO (`arXiv:2612.32260v1`)](https://arxiv.org/abs/2612.32260v1) · [DISA (`arXiv:2612.32176v1`)](https://arxiv.org/abs/2612.32176v1) · [LoopLattice (`arXiv:2612.33353v1`)](https://arxiv.org/abs/2612.33353v1) · [Loop.xpu (`arXiv:2612.32117v1`)](https://arxiv.org/abs/2612.32117v1) | Last-loop KV + first-loop injection solves 10–40-step arithmetic silently under unrelated cover text (`99–100%` J-lens recovery); short multi-loop training breaks benign overfitting via spectral sharpening; `LoopSafeDPO` & `DISA` expose shallow-depth (`d=1`) and margin-inversion safety blind spots; `LoopLattice` & `Loop.xpu` push H100 and mobile SoC decoding speed. |
| Dec 17–18 | [SelfLoop-RL (`arXiv:2612.28220v1`)](https://arxiv.org/abs/2612.28220v1) ([code](https://github.com/shibing624/selfloop-rl)) · [Sharp Frontiers (`arXiv:2612.29078v1`)](https://arxiv.org/abs/2612.29078v1) · [Depth Is a Privacy Surface (`arXiv:2612.30129v2`)](https://arxiv.org/abs/2612.30129v2) | `SelfLoop-RL` (Ouro-1.4B/2.6B & frozen Qwen4-35B-A3B) separates accuracy-gaining vs token-saving problems and shows 4K gains can invert at 16K; ICLR 2027 `Sharp Frontiers` proves tight `O((JT)^(-1/d))` & schedule-order bounds; `LOOPTRACE` exposes depth-indexed privacy/unlearning leaks. |
| Dec 15–16 | [SinkLoop (`arXiv:2612.26528v2`)](https://arxiv.org/abs/2612.26528v2) ([code](https://github.com/Joey-Zhang04/SinkLoop)) · [LoopFlash (`arXiv:2612.26350v1`)](https://arxiv.org/abs/2612.26350v1) · [Do Loops Count as Reasoning Steps? (`arXiv:2612.25599v1`)](https://arxiv.org/abs/2612.25599v1) | `SinkLoop` traces shallow-prefill failure to a `21×` attention-sink drop and cuts prefix KV/FLOPs `63–68%` (`4×` 8K concurrency); `LoopFlash` reaches `5.56–13.24×` greedy speedup via noise-position LoRA drafting; mechanistic probes show later loops boost top tokens (`42–68%`) far more than changing them (`3–22%`). |
| Dec 13–14 | [LoopServe (`arXiv:2612.20507v1`)](https://arxiv.org/abs/2612.20507v1) · [DeltaLoop (`arXiv:2612.22671v1`)](https://arxiv.org/abs/2612.22671v1) · [SAE Loop Repair (`arXiv:2612.21288v1`)](https://arxiv.org/abs/2612.21288v1) · [Survey (`arXiv:2612.21644v4`)](https://arxiv.org/abs/2612.21644v4) | `LoopServe` adds an intra-token Step Layer (`2.0×` over `loop-sglang`, `2.7×` over patched `vLLM`); `DeltaLoop` write control matches `1.5×` compute; one SAE covers all loops and MLPs actively repair ablated features on the next pass. |
| Dec 8–11 | [MiMiMo (`arXiv:2612.13385v1`)](https://arxiv.org/abs/2612.13385v1) ([EN](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.en.md)/[ZH](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.zh.md)) · [SafeLoop v2 (`arXiv:2612.18672v2`)](https://arxiv.org/abs/2612.18672v2) · [Depth Without Composition (`arXiv:2612.17704v1`)](https://arxiv.org/abs/2612.17704v1) · [LoopExit (`arXiv:2612.17080v1`)](https://arxiv.org/abs/2612.17080v1) · [MixLoop (`arXiv:2612.15467v1`)](https://arxiv.org/abs/2612.15467v1) | First controlled 700B MoE looping study (`+0.74%` params matches `+38%` depth upcycling, `-11%` val loss); two-hop composition & extrapolated refusal collapse diagnostics; `LoopExit` (`1.92–1.98×` 128K TTFT on up to 69B MoEs) and `MixLoop` (`2.36×` heterogeneous-budget throughput). |
| Nov 26–Dec 7 | [Looped DeepSeek-V4.1 (`v4.1`)](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.en.md) · [Looped CED (`arXiv:2611.13378`)](https://arxiv.org/abs/2611.13378) · [TALA (`arXiv:2611.39694v2`)](https://arxiv.org/abs/2611.39694v2) · [LoopAhead (`arXiv:2611.40037v1`)](https://arxiv.org/abs/2611.40037v1) · [LoopViM (`arXiv:2612.11715v2`)](https://arxiv.org/abs/2612.11715v2) | Orthogonal 552B CED routes (`31.5M` adapter vs `36.8×` KV reduction), `TALA` (`12×` KV compression), `LoopAhead` (`3.75–7.97×` greedy speedup), and `LoopViM` compact visual working memory (`4.7×` less compute in 3D reconstruction). |

**One comparison worth remembering:** [Huginn](https://arxiv.org/html/2502.05171v2) improves from 49.07 to 69.91 on ARC-Easy when *one checkpoint* moves from 4 to 32 visits. [LoopCoder-v2](https://arxiv.org/html/2606.18023v1) scores 43.0 → 64.4 → 27.6 on SWE-bench Verified for *separately trained* one-, two- and three-pass variants. The studies vary different things. Neither identifies a universal optimal depth.

## Verified open-source repositories & checkpoints

| Project | Role / Family | Official Code & Weights |
|---|---|---|
| **SenseNova-Loop-9B** | Open 9B multimodal looped decoder (`4+24×2+4`, 2-stream mHC) · `F03/F04` | [OpenSenseNova/SenseNova-Loop](https://github.com/OpenSenseNova/SenseNova-Loop) · [HF Weights](https://huggingface.co/sensenova/SenseNova-Loop-9B) |
| **Dory1.0-4B** | Elastic-depth nGPT with last-loop historical KV · `F08/F06` | [arXiv:2611.03998v1](https://arxiv.org/abs/2611.03998v1) · [HF BF16 Weights](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16) |
| **Ouro (LoopLM)** | Entropy-regularized adaptive exit LMs (1.4B / 2.6B) · `F06/F03` | [Project](https://ouro-llm.github.io/) · [HF Weights](https://huggingface.co/ByteDance/Ouro-2.6B) |
| **SelfLoop-RL** | Length-rewarded RL on Ouro-1.4B/2.6B & frozen Qwen4-35B-A3B · `F09/F07` | [shibing624/selfloop-rl](https://github.com/shibing624/selfloop-rl) · [HF 35B-A3B Adapter](https://huggingface.co/shibing624/SelfLoop-Qwen4-35B-A3B) |
| **SinkLoop** | Attention-sink-preserving shallow-prefill KV reuse (Triton) · `F08` | [Joey-Zhang04/SinkLoop](https://github.com/Joey-Zhang04/SinkLoop) · [arXiv:2612.26528v2](https://arxiv.org/abs/2612.26528v2) |
| **MoLT** | Cross-loop KV memory (`MoLT-KV` / `U-MoLT`) · `F08/F03` | [hustvl/MoLT](https://github.com/hustvl/MoLT) · [arXiv:2611.34923v1](https://arxiv.org/abs/2611.34923v1) |
| **TALA** | Token-Anchored Latent Attention (`12×` KV compression) · `F08` | [ddshif/TALA](https://github.com/ddshif/TALA) · [arXiv:2611.39694v2](https://arxiv.org/abs/2611.39694v2) |
| **LoopAhead** | Training-free foresight-guided self-speculative decoding · `F08` | [whucs21Mzy/loopahead](https://github.com/whucs21Mzy/loopahead) · [arXiv:2611.40037v1](https://arxiv.org/abs/2611.40037v1) |
| **FlashLoop** | Training-free cross-loop token-sparse lazy updates & KV quant · `F08/F07` | [Superone77/FlashLoop](https://github.com/Superone77/FlashLoop) · [arXiv:2609.29812](https://arxiv.org/abs/2609.29812) |
| **LoopViM** | Compact persistent visual working memory for 3D reconstruction · `F12/F08` | [Inception3D/LoopViM](https://github.com/Inception3D/LoopViM) · [arXiv:2612.11715v2](https://arxiv.org/abs/2612.11715v2) |
| **Spectral Overthinking** | Theory & Ouro-1.4B probes for spectral sharpening / overthinking · `F02/F05` | [haonan-xiao/looped-overthinking](https://github.com/haonan-xiao/looped-overthinking) · [arXiv:2612.33405v1](https://arxiv.org/abs/2612.33405v1) |
| **Looped DeepSeek-V4.1** | `31.5M` frozen-552B decoder adapter + `vLLM` CUDA Graph plugin · `F07/F08` | [jasontitus/mlx-stq-trainer](https://github.com/jasontitus/mlx-stq-trainer) · [Eval Kit](https://github.com/jasontitus/dsv41-loop-eval) · [HF Adapter](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) |
| **Huginn-0125** | 3.5B recurrent-depth pretraining (`Prelude-Core-Coda`) · `F03` | [seal-rg/recurrent-pretraining](https://github.com/seal-rg/recurrent-pretraining) · [HF Weights](https://huggingface.co/tomg-group-umd/huginn-0125) |
| **Mixture-of-Recursions** | Token-level recursive depth routing (NeurIPS 2025) · `F06` | [raymin0223/mixture_of_recursions](https://github.com/raymin0223/mixture_of_recursions) · [arXiv:2507.10524](https://arxiv.org/abs/2507.10524) |
| **Awesome-Looped-Transformers** | Companion 109-paper catalog for `arXiv:2611.35712v2` survey · `F01` | [ngocdaobao/Awesome-Looped-Transformers](https://github.com/ngocdaobao/Awesome-Looped-Transformers) · [arXiv:2611.35712v2](https://arxiv.org/abs/2611.35712v2) |

## Automated daily update & refactor with AI Skill (`atlas-maintain`)

This repository ships with a self-contained AI agent skill — **[`.github/skills/atlas-maintain/SKILL.md`](.github/skills/atlas-maintain/SKILL.md)** — paired with a zero-dependency discovery CLI ([`scripts/discover_latest.py`](scripts/discover_latest.py)) and strict validation CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Next time you want an AI coding agent to fetch new papers/repos, verify primary sources, audit/refactor the repository, run all checks, and `git commit && git push` automatically, use it directly:

### 1. Zero-setup in GitHub Copilot (VS Code / Copilot CLI)

Copilot automatically discovers workspace skills under `.github/skills/`. Open this repository and send:

```text
Use the atlas-maintain skill to run a full update and refactor of loop-transformer-atlas.
```

Or target a specific mode:

- **Papers & repos sync only:** `Use atlas-maintain (mode: update) to discover and integrate new Looped Transformer papers and GitHub repos since the last cutoff.`
- **Add a long-form bilingual deep dive:** `Use atlas-maintain (mode: deep-dive) to write a bilingual deep dive for arXiv:<ID>.`
- **Global code, link & UX refactor only:** `Use atlas-maintain (mode: refactor) to audit and optimize the repository, web portal, and CI.`

### 2. Using with Claude Code, Codex, Cursor, or global user skills

Reference the skill file directly (`@.github/skills/atlas-maintain/SKILL.md`) or symlink it into your personal skills folder:

```sh
ln -s "$PWD/.github/skills/atlas-maintain" ~/.copilot/skills/atlas-maintain
```

### 3. Underlying CLI commands (also usable manually)

```sh
# 1. Discover unindexed arXiv papers & active GitHub repos since the latest cutoff
npm run discover -- --since 2026-12-15 --include-github

# 2. Rebuild casebooks, survey HTML, and deep-dive reader JSON
npm run build

# 3. Run the full schema, manifest, bilingual, and link integrity suite (same as GitHub Actions CI)
npm run check

# 4. Preview the static interactive portal locally at http://127.0.0.1:8000/
npm run serve
```

## Scope and reuse

The workbook’s **F01–F13** taxonomy is the primary route through the pinned 376-paper survey (`2026-11-26`), complemented by **42 post-survey** frontier updates (`data/updates.mjs`, through `2026-12-22`). The **50 curated** case notes use six **A–F** editorial questions to drive the interactive maps; the historical seed index has 333 records. These collections overlap and must not be added together. [Edition contents, metadata and image rights](survey/README.md) · [Evidence](EVIDENCE.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Citation](CITATION.cff) · [Licenses](LICENSE).
