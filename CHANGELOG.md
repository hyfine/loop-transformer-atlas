# Changelog · 更新日志

All notable updates to **Loop Transformer Atlas** are documented here.
The pinned November 26, 2026 illustrated survey archive (`survey/`, 376 papers, `F01–F13`) remains intact; subsequent papers, repos, deep dives, and engineering upgrades are tracked incrementally below.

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
