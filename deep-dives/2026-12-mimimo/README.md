# MiMiMo (700B Expert-Tied Looped MoE) — Bilingual Deep Dive

**Paper:** *Scaling Looped Language Models: Regularization and Efficiency in Depth*  
**Authors:** Boyi Zeng, Jianyu Wei, Bo Yang, Zekang Li, Shijie Cao, Zhouhan Lin, Fuli Luo (LLM-Core Xiaomi & LUMIA Lab, Shanghai Jiao Tong University)  
**arXiv:** [`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1) (Submitted 2026-12-08 · 18 pages)  
**Atlas Taxonomy:** `F04 · Looped Mixture of Experts` (primary) · `F03 · Scaled Pretraining & Architectures` · `F07 · Retrofitting` | Lens: `B` & `D`

## Read the Deep Dive

- **简体中文完整深度讲解：** [MiMiMo-Deep-Dive.zh.md](MiMiMo-Deep-Dive.zh.md)
- **Full English Deep Dive:** [MiMiMo-Deep-Dive.en.md](MiMiMo-Deep-Dive.en.md)
- **Original Paper Figures & Provenance:** [figures/SOURCES.md](figures/SOURCES.md) (all 10 original figures from `arXiv:2612.13385v1`)

## Key Numbers at a Glance (708.9B HySparse2 MoE · 87B-token Agentic SFT)

| Dimension | Vanilla (47 execs) | Model Loop (69 execs) | **Expert-Tied Loop / MiMiMo (69 execs)** | Depth Upcycling (69 execs) |
|---|---|---|---|---|
| Added parameters | `0` | `0` | **`+5.26B (+0.74%)`** | `+271.0B (+38.2%)` |
| Training loss (87B) | `0.333` | `0.350` | **`0.347`** (`+0.014` vs Vanilla) | `0.330` |
| Validation loss (87B) | `0.643` | `0.582` | **`0.571`** (`-11%` vs Vanilla) | `0.573` |
| Held-out loss (87B) | `1.756` | `1.710` | **`1.699`** (`-3.2%` vs Vanilla) | `1.702` |
| DeepSWE pass rate / tokens | `23.0%` / `122K` | `37.2%` / — | **`44.0%` (`+20.9 pp`) / `83K` (`-32%`)** | `45.1%` / — |
| AutomationBench pass rate / tokens | `35.8%` / `8.8K` | `40.5%` / — | **`44.3%` (`+8.5 pp`) / `7.8K` (`-11%`)** | `44.8%` / — |
| Internal benchmark pass rate / tokens | `40.5%` / `77K` | `48.2%` / — | **`49.7%` (`+9.2 pp`) / `49K` (`-36%`)** | `47.2%` / — |

*(All figures above are directly from Table E.1, Section 3–5, and Figure 1 / Figure 9 of `arXiv:2612.13385v1`; differences quoted in the paper are computed before rounding, e.g., `44.0% - 23.0%` is reported as `20.9` percentage points.)*

← Back to [Deep Dives Catalog](../README.md) · [Atlas Homepage](../../README.md)
