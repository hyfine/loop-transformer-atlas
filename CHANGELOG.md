# Changelog · 更新日志

All notable updates to **Loop Transformer Atlas** are documented here.
The pinned November 26, 2026 illustrated survey archive (`survey/`, 376 papers, `F01–F13`) remains intact; subsequent papers, repos, deep dives, and engineering upgrades are tracked incrementally below.

## [2026.12.28] — End-of-December 2026 Frontier Sync, Library Type Filter & Version-Sync CI

### Added
- **16 newly verified post-snapshot entries (`data/updates.mjs`, 42 → 58, through `2026-12-28`)**: `Looped Weight-Space Programming (LoopedWSP)`, `Good Readers Can Be Poor Writers (Looped-KV)`, `ACE Music v1 Flash`, `2DSD (Two-Dimensional Speculative Decoding)`, `Marlin (Recurrent KV Memory)`, `Polyphase Looped Language Models`, `Reversal Blocking`, `LoopSlice-CIM`, `Between-Loop vs Readout Rank-1 Updates`, `Looping Improves LLM Self-Assessment`, `Energy-Efficient Edge GPU Looped SSD`, `HelixLoop`, `Don’t Restart the Loop (Looped Diffusion LMs)`, `LoopTitan (Critical Looped MoE Control)`, `Concertina`, and `LoopDuet`.
- **6 new curated `A–F` mechanism cases (`data/works.mjs`, 50 → 56)**: `LoopTitan`, `Marlin`, `2DSD`, `Good Readers, Poor Writers`, `ACE Music v1 Flash`, and `LoopedWSP`; regenerated `docs/routes.en.md` and `docs/routes.zh.md`.
- **Verified code & project links**: added `mbzuai-oryx/LoopedWSP`, `ElementQi/looped-kv`, `SqueezeAILab/2DSD`, `smart-pigsy/reversal-blocking-cot`, `datamllab/LoopTitan`, `myboker/concertina`, and `acemusic.ai/acemusic-v1-flash/`.

### Changed & Fixed
- **Enriched four open research directions (`data/frontier.mjs`)** with late-December evidence on read/write KV decoupling, 2D token+depth speculative decoding, manifold-aligned virtual prefix KV memory (`Marlin`), and Muon non-revisit MoE controls (`LoopTitan`).
- **Added type filter to `#library/all/frontier` (`assets/app.mjs`)**: users can now filter the 58-entry frontier feed jointly by `F01–F13` family and entry type (`Paper` / `Release` / `Repo` / `Survey`).
- **Strengthened `scripts/check.mjs`**: enforces unique URLs across `data/updates.mjs` and strict version synchronization across `data/updates.mjs` (`frontierCutoff`), `package.json`, and `CITATION.cff`.

## [2026.12.22] — Late-December 2026 Frontier Sync & Portal/CI Refactor

### Added
- **20 newly verified post-snapshot entries (`data/updates.mjs`, 22 → 42, through `2026-12-22`)**: `OmegaLoop`, `Post-Training Loops in Hybrid LLMs`, `The Depth Tax`, `Spectral Sharpening & Statistical Overthinking`, `LoopLattice`, `Reasoning Under a Cover Text`, `LoopSafeDPO`, `DISA`, `Loop.xpu`, `Depth Is a Privacy Surface`, `Sharp Parameter-Computation Frontiers (ICLR 2027)`, `SelfLoop-RL`, `SinkLoop`, `LoopFlash`, `Do Loops Count as Reasoning Steps?`, `DeltaLoop`, `Looped Transformers: Parameter Efficiency to Test-Time Scaling` (survey), `Shared Feature Space & Loop Repair (SAE)`, `LoopServe`, and `LoopViM`.
- **6 new curated `A–F` mechanism cases (`data/works.mjs`, 44 → 50)**: `LoopViM`, `LoopServe`, `SinkLoop`, `SelfLoop-RL`, `Cover-Text Latent CoT`, and `Post-Training Hybrid Loops`; regenerated `docs/routes.en.md` and `docs/routes.zh.md`.
- **Verified code & model links**: added `shibing624/selfloop-rl` (+ 35B-A3B adapter), `Joey-Zhang04/SinkLoop`, `haonan-xiao/looped-overthinking`, `Inception3D/LoopViM`, and `ngocdaobao/Awesome-Looped-Transformers` (companion repo for `arXiv:2611.35712v2`); upgraded `SafeLoop` to `arXiv:2612.18672v2`.

### Changed & Fixed
- **Enriched all 6 open research directions (`data/frontier.mjs`)** with late-December evidence on hybrid post-training, attention-sink KV reuse, step-level serving, cover-text CoT monitorability, length-RL budget sensitivity, and all-depth safety/privacy.
- **Refactored web library UX (`assets/app.mjs`, `assets/style.css`)**: sorted `#library/all/frontier` strictly newest-first, added color-coded `PAPER`/`REPO`/`RELEASE`/`SURVEY` kind badges, and refreshed `#overview` Frontier Notebook cards.
- **Fixed duplicate URL output in `scripts/discover_latest.py`**: normalized trailing punctuation before set deduplication.
- **Upgraded `.github/workflows/ci.yml`** to `actions/checkout@v7`, `actions/setup-node@v7`, and `actions/setup-python@v7` to eliminate Node.js 20 deprecation warnings on GitHub Actions runners.

## [2026.12.14] — December 2026 Frontier Sync, Refactor & AI Self-Update Skill

### Added
- **Post-snapshot frontier feed (`data/updates.mjs`)**: 22 verified post-Nov-26 papers, surveys, releases, and open-source repositories (through `2026-12-14`), browsable and filterable by `F01–F13` in `#library/all/frontier`.
- **12 new curated mechanism cases (`data/works.mjs`, 32 → 44)** across all six `A–F` lenses: `Looped CED`, `Looped-WAM`, `TALA`, `LoopAhead`, `Shallow Training, Deep Gains`, `Looped DeepSeek-V4.1`, `MiMiMo`, `Depth Is Not Enough`, `Direct Mixture Optimization`, `MixLoop`, `LoopExit`, and `Depth Without Composition`; regenerated bilingual casebooks (`docs/routes.en.md`, `docs/routes.zh.md`).
- **Two new research directions (`data/frontier.mjs`, 4 → 6)**: *Does extra depth actually compose?* (compositional generalization & frozen-KV bounds) and *Regularization, shallow RL & safety at scale* (700B MoE self-regularization, shallow RFT, and depth-extrapolated refusal safety).
- **Reusable AI maintenance skill (`.github/skills/atlas-maintain/SKILL.md`)** and zero-dependency discovery CLI (`scripts/discover_latest.py`) for autonomous periodic updates and repository refactoring, documented in both `README.md` and `README.zh-CN.md`.
- **GitHub repository infrastructure**: GitHub Actions CI (`.github/workflows/ci.yml`), structured Issue/PR templates (`.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md`), and zero-dependency `package.json` workflow scripts.

### Changed & Fixed
- **Fixed broken survey build & manifest verification**: reconciled `survey/manifest.json`, `scripts/build_survey.py`, and `scripts/check.mjs` with the two raw architecture plates added in commit `4ce0f8b`, and rebuilt `data/survey-reader.json` and `data/survey-model-notes.mjs`.
- **Refactored web portal (`assets/app.mjs`, `assets/navigation.mjs`, `assets/style.css`)**: replaced hardcoded case counts and dates with live data-driven counters, added an interactive 4-metric corpus stats strip to `#overview`, and added `#library/<family>/frontier` deep linking.
- **Strengthened `scripts/check.mjs`**: now validates `data/updates.mjs`, `data/deep-dives-reader.json`, `data/survey-reader.json`, and `.github/skills/atlas-maintain/SKILL.md` end-to-end.

## [2026.12.08] — MiMiMo 700B Deep Dive & Scalable Deep-Dives Reader

- Added bilingual deep dive on **MiMiMo** (`arXiv:2612.13385v1`, 708.9B MoE) with 10 original figures and provenance ledger.
- Added in-browser bilingual Markdown-to-HTML reader (`scripts/build_deep_dives.py`, `data/deep-dives-reader.json`) and `#deep-dives` portal tab.

## [2026.12.04] — Looped DeepSeek-V4.1 Deep Dive

- Added bilingual deep dive comparing Route A (`v4.1` frozen-base 31.5M decoder adapter) vs Route B (`Looped CED`, `arXiv:2611.13378`) on the 552B DeepSeek-V4.1-Flash asymmetric CED backbone.

## [2026.11.27] — Illustrated Survey Edition & Interactive Atlas Launch

- Published the 376-paper illustrated survey (`survey/`), 23-sheet workbook, WeChat illustrated edition, 32 curated A–F case notes, 333-entry discovery seed index, and URL-level audit ledger (`data/visits.csv`).
