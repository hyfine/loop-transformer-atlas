# Looped DeepSeek-V4.1 (552B Asymmetric CED) — Bilingual Deep Dive

**Routes Covered:**
- **Route A (`v4.1` Open-Channel Retrofit):** Jason Titus & open-source community ([Blog](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) · [HF Weights](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) · [Independent Audit](https://github.com/jasontitus/mlx-stq-trainer/blob/main/docs/REVIEW_2026-12-05.md))
- **Route B (`Looped CED`):** Jiaqi Leng, Minshen Zhang, Hao Zhang, et al., *Looping Deeper Without Growing the KV Cache* ([`arXiv:2611.13378`](https://arxiv.org/abs/2611.13378))
- **Atlas Taxonomy:** `F07 · Retrofitting` & `F08 · Inference Efficiency & Serving` | Lenses: `D · Convert a checkpoint` & `E · Run loops efficiently`

## Read the Deep Dive

- **简体中文完整深度讲解：** [Looped-DeepSeek-V4.1-Deep-Dive.zh.md](Looped-DeepSeek-V4.1-Deep-Dive.zh.md)
- **Full English Deep Dive:** [Looped-DeepSeek-V4.1-Deep-Dive.en.md](Looped-DeepSeek-V4.1-Deep-Dive.en.md)
- **Figures & Provenance:** [figures/SOURCES.md](figures/SOURCES.md) (dedicated 40-layer SVG architecture diagram + 3 original figures from `arXiv:2611.13378v1`)

## Two Orthogonal Routes on the Same 552B Backbone

| Dimension | Route A: `v4.1` Decoder Retrofit | Route B: `Looped CED` (`arXiv:2611.13378`) |
|---|---|---|
| **Weight strategy** | 100% frozen 552B base + **`31.5M` (`0.0057%`)** adapter | Native pretraining (shared weights) + stochastic depth |
| **Loop scope** | Decoder middle **`L24–L35`** (`12` layers, `T = 2/3`) | Encoder core **`L2–L19`** (`18` layers, `T = 4/8`) |
| **Global KV impact** | Zero global KV written; `L24/28/32` re-run CSA2 Indexer on `L20` KV + isolated 128-tok SWA | Refines `L2/L8/L14` KV sources; **Last-Round KV Sharing** keeps `1.6 KB/tok` (**`36.8×`** reduction at `T=8`) |
| **Serving highlights** | `vLLM` Full Decode CUDA Graphs (`506 tok/s @ c=36`), preserves `DSpark` (`1.5×`), rescues `1.75-bit` Mac (`+18.2 pts`) | `SGLang` on `4×GB200`: 128K concurrency `OOM → 38 req`, 8K/1K throughput `3.6×`, agent median TTFT `29.7×` lower |

← Back to [Deep Dives Catalog](../README.md) · [Atlas Homepage](../../README.md)
