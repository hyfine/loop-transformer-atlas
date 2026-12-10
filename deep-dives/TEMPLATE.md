# New Paper Deep Dive Template & Checklist

Use this template whenever adding a new paper to `deep-dives/YYYY-MM-<slug>/`.

## 1. Directory Layout

```text
deep-dives/YYYY-MM-<slug>/
  README.md                   # Bilingual landing card + key metrics table
  <Slug>-Deep-Dive.zh.md      # Full Chinese deep dive
  <Slug>-Deep-Dive.en.md      # Full English deep dive
  figures/
    fig1_....png              # High-DPI renders/crops directly from paper PDF/TeX
    SOURCES.md                # Exact paper version, figure numbers, PDF pages, license
```

## 2. Recommended Section Structure

Use explicit `<a id="sec-..."></a>` anchors so `scripts/check.mjs` verifies all TOC fragment links automatically.

1. **Header & Metadata Box** — Title, authors, org, pinned arXiv version & date, PDF page count, Atlas family (`F01–F13`) & lens (`A–F`), figure provenance note.
2. **One-Page Executive Summary** (`#sec-summary`) — One-sentence thesis, overview figure, key numbers table *with explicit comparison regimes* (equal-token vs equal-FLOPs vs fixed-checkpoint).
3. **Problem & Motivation** (`#sec-problem`) — What bottleneck exists and why naive solutions fail.
4. **Base Architecture Anatomy** (`#sec-base-arch`) — Exact layer counts, attention/MoE/KV topology, and why the loop is placed where it is.
5. **Loop Design Space & Mechanics** (`#sec-mechanism`) — Execution schedule, weight-sharing boundary, KV policy, equations/formalization, parameter & compute ledger.
6. **Core Empirical Findings** — One dedicated section per major claim, embedding original paper figures with a 3-part reading guide (*How to read → What it proves → What it does NOT prove*).
7. **Complete Quantitative Ledger** (`#sec-full-tables`) — Verified checkpoint tables from main text & appendices.
8. **Cross-Model Comparison in Atlas** (`#sec-landscape`) — Side-by-side table against MiMiMo, Looped DeepSeek-V4.1, GLM-5.4, SenseNova-Loop, Dory, Ouro, MoLT, etc.
9. **Limitations, Unmeasured Quantities & Engineering Takeaways** (`#sec-limitations`) — Explicitly separate paper facts, derived analysis, and unmeasured claims.
10. **Common Misreadings, FAQ, Glossary & Figure Index** (`#sec-faq`, `#sec-references`).

## 3. Registration & Pre-Push Verification

- [ ] Add one entry to `data/deep-dives.mjs` (powers the static website `#deep-dives` tab and homepage).
- [ ] Add a row to `deep-dives/README.md`, `deep-dives/README.zh-CN.md`, `README.md`, and `README.zh-CN.md`.
- [ ] Update the Frontier Notebook table in both root READMEs if applicable.
- [ ] Run `python3 scripts/build_deep_dives.py` to update `data/deep-dives-reader.json` for in-browser reading.
- [ ] Run `node scripts/check-deep-dives.mjs` from the repository root and confirm `OK:` with zero errors.
