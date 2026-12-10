<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="../README.md">Atlas Home</a> · <a href="https://hyfine.github.io/loop-transformer-atlas/#deep-dives">Interactive Web Index →</a></p>

# Paper Deep Dives · Loop Transformer Atlas

This directory hosts **long-form, evidence-grounded technical deep dives** on landmark and newly released Looped Transformer papers and models published alongside or after the pinned November 26, 2026 survey snapshot (`376` papers, `F01–F13`).

Each paper gets a self-contained folder (`YYYY-MM-<slug>/`) containing bilingual guides, extracted original paper figures with provenance (`figures/SOURCES.md`), verified tables, and cross-model comparisons against the Atlas taxonomy.

## Published Deep Dives

| Date | Model / Paper | Org & Scale | Atlas Family / Lens | Languages | Original Paper | Key Takeaway |
|---|---|---|---|---|---|---|
| **2026-12-08** | **[MiMiMo](2026-12-mimimo/README.md)** — *Scaling Looped Language Models: Regularization and Efficiency in Depth* | Xiaomi LLM-Core & SJTU · **708.9B MoE** (`24B` active, HySparse2) | `F04` (`F03`/`F07`) · `B` / `D` | [English](2026-12-mimimo/MiMiMo-Deep-Dive.en.md) · [简体中文](2026-12-mimimo/MiMiMo-Deep-Dive.zh.md) · [10 Figures](2026-12-mimimo/figures/SOURCES.md) | [arXiv:2612.13385v1](https://arxiv.org/abs/2612.13385v1) | Expert-tied loop over `L2–L23` (`+0.74%` params) matches `+38%` depth upcycling on 3 agent benchmarks, self-regularizes under data repetition (`-11%` val loss), and cuts generated tokens by `11%–36%`. |
| **2026-12-04** | **[Looped DeepSeek-V4.1](2026-12-looped-deepseek-v4.1/README.md)** — *Two Orthogonal Routes on a 552B Asymmetric CED* | Open-source (`v4.1`) & UCSD/THU/NJU (`Looped CED`) · **552B MoE** (`16B`/`8B` active) | `F07` / `F08` · `D` / `E` | [English](2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.en.md) · [简体中文](2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md) · [4 Figures](2026-12-looped-deepseek-v4.1/figures/SOURCES.md) | [Blog](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) · [arXiv:2611.13378](https://arxiv.org/abs/2611.13378) | Compares frozen-base decoder-middle LoRA retrofit (`31.5M` params, `0.0057%`) vs encoder-side `Looped CED` with last-round KV sharing (`36.8×` global KV reduction at `T=8`). |

## Repository Structure for Future Papers

```text
deep-dives/
  README.md                  # English catalog (this file)
  README.zh-CN.md            # Chinese catalog
  TEMPLATE.md                # Standardized checklist & structure for new papers
  YYYY-MM-<slug>/            # One self-contained directory per new paper
    README.md                # Quick bilingual summary card & key metrics table
    <Slug>-Deep-Dive.en.md   # Full English deep dive
    <Slug>-Deep-Dive.zh.md   # Full Chinese deep dive
    figures/
      fig1_....png           # Original paper figures (crisp vector renders/crops)
      SOURCES.md             # Exact arXiv version, PDF page numbers & license notes
```

### Adding a New Paper Deep Dive (3 Steps)

1. **Create `deep-dives/YYYY-MM-<slug>/`** following [`TEMPLATE.md`](TEMPLATE.md): extract original figures with [`figures/SOURCES.md`](TEMPLATE.md) attribution and write `<Slug>-Deep-Dive.zh.md` and `<Slug>-Deep-Dive.en.md`.
2. **Register one metadata entry in [`../data/deep-dives.mjs`](../data/deep-dives.mjs)** — this single registry automatically updates the GitHub Pages **Deep Dives** tab (`#deep-dives`) and homepage highlights with zero HTML/JS edits.
3. **Build web reader & validate:** add a row to `deep-dives/README.md`, `deep-dives/README.zh-CN.md`, and top-level `README.md` / `README.zh-CN.md`, then run `python3 scripts/build_deep_dives.py && node scripts/check-deep-dives.mjs` to compile the in-browser reader (`data/deep-dives-reader.json`) and verify all links, anchors, figures, and bilingual metadata before pushing.
