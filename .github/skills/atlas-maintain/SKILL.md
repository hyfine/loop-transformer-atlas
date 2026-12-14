---
name: atlas-maintain
description: Autonomous daily/periodic update and global refactoring workflow for Loop Transformer Atlas. Use when asked to update the repo with the latest Looped / Recurrent-Depth Transformer papers, models, or open-source repositories (日常更新、拉取最新论文和仓库), add a new paper deep dive, or audit and refactor the repository, web portal, build scripts, and CI to maintain best-in-class GitHub quality.
---

# Loop Transformer Atlas · Autonomous Update & Refactor Skill

Keep **Loop Transformer Atlas** (`hyfine/loop-transformer-atlas`) continuously up to date with primary-source research and engineered to the highest GitHub repository standards—without breaking its evidence discipline or pinned archival snapshot.

## 1. Execution Modes

Infer mode from the user's request (default to `full` when unspecified):

| Mode | When to use | Scope |
|---|---|---|
| `full` *(default)* | "日常更新与 refactor", "update and optimize repo" | Discovery → Primary-source verification → Data & README updates → Global audit & refactor → Full verification |
| `update` | "更新最新论文和仓库", "sync new papers" | Discovery → Verification → `data/updates.mjs`, `data/works.mjs`, `data/frontier.mjs`, READMEs, `EVIDENCE.md`, `CHANGELOG.md` → Verification |
| `deep-dive` | "给论文 X 新增精读" | Full paper PDF read → `deep-dives/YYYY-MM-<slug>/` (following `deep-dives/TEMPLATE.md`) → `data/deep-dives.mjs` → `npm run build:deep-dives` → READMEs → Verification |
| `refactor` | "全局审视与优化仓库", "audit & refactor" | Code, data-schema, accessibility, build-pipeline, CI, and link audit → Targeted surgical refactors → Verification |

## 2. Non-Negotiable Evidence & Repository Invariants

1. **Primary sources only.** Verify every paper on `arxiv.org` or its official publisher page, and every repository/checkpoint on the authors' official GitHub/Hugging Face organization. Reject reposts, clickbait summaries, and unrelated quantization mirrors.
2. **Verify every external URL before writing it.** Run an HTTP check (`curl -s -o /dev/null -w "%{http_code}" -L --max-time 10 <url>`) on every newly added GitHub/HF/blog link. Never commit a 404 or guessed URL.
3. **Never conflate comparison regimes.** Every numeric claim MUST state its control:
   - *Fixed checkpoint* inference-depth sweep vs *separately trained* loop-count variants;
   - *Equal-token* vs *equal-FLOPs* vs *equal wall-clock step time*;
   - *Persistent KV capacity* vs *per-step memory traffic* vs *prefill TTFT*.
4. **Never add overlapping counts together.** The `376` archived survey papers (`survey/`), `N` post-survey updates (`data/updates.mjs`), `M` curated `A–F` cases (`data/works.mjs`), and `333` discovery seed entries (`data/seed-index.json`) overlap—always report them separately.
5. **Preserve the pinned November 26, 2026 survey archive (`survey/`).** Do not modify `survey/Loop_Transformer_Landscape.xlsx` or `survey/Loop_Transformer_Survey_zh_illustrated.md` during routine updates; incremental additions belong in `data/updates.mjs`, `data/works.mjs`, `data/frontier.mjs`, and `deep-dives/`.
6. **Strict bilingual parity (`[en, zh]`).** Every user-facing record in `data/*.mjs` must supply both English and Simplified Chinese strings and pass `scripts/check.mjs`.
7. **Zero runtime bloat.** Keep the GitHub Pages site (`index.html`, `assets/*`) 100% static ES modules with zero external runtime frameworks, analytics, CDN fonts, or secrets. Never commit paper PDFs or model weights.

## 3. Step-by-Step Workflow

### Phase 1 · Automated Discovery (Papers, Repos & Releases)

1. Read the current cutoff date from `data/updates.mjs` (`frontierCutoff`).
2. Run the built-in zero-dependency discovery script from the repository root:
   ```sh
   python3 scripts/discover_latest.py --since <YYYY-MM-DD> --include-github
   ```
   Use a `--since` window starting at least **7 days before** `frontierCutoff` so late-indexed arXiv announcements and `v2`/`v3` revisions with new code links are not missed.
3. Supplement the script with targeted web searches for non-arXiv industry releases and model blogs (e.g., Z.ai, OpenSenseNova, NVIDIA Nemotron, Xiaomi, DeepSeek, ByteDance Seed, Hugging Face trending looped/recurrent-depth checkpoints).
4. Inspect recent commits on upstream community trackers (`asimfish/awesome_loop_transformer`, `clutch-61/awesome-loop-transformers`) for newly published official code links on existing papers.

### Phase 2 · Triage & Primary-Source Verification

For every candidate from Phase 1:

1. **Read the full arXiv abstract** (and PDF/HTML methods + tables for top candidates). Never summarize from a title alone.
2. **Verify code/weights URLs** with `curl` (require HTTP `200`). Omit unverified/404 repo links.
3. **Decide placement tier**:
   - **Tier 1 → `data/updates.mjs` (Post-Snapshot Frontier Feed):** All genuine, verified new Looped / Recurrent-Depth Transformer papers, companion surveys, model releases, and official code releases since `2026-11-26`.
   - **Tier 2 → `data/works.mjs` (Curated `A–F` Interactive Map & Casebook):** Promote only *mechanism-defining or paradigm-testing* works (new architectural primitive, 50B+ controlled scaling, serving co-design breakthrough, or strong negative/theoretical boundary) that strengthen one of the six `A–F` lenses. Keep entries crisp and non-redundant.
   - **Tier 3 → `data/frontier.mjs` (`directions`):** Update an existing open research direction or add a new one when multiple papers converge on a new engineering trade-off or falsifiable open question.
   - **Tier 4 → `deep-dives/YYYY-MM-<slug>/`:** Only when explicitly requested or when a flagship 100B+ / watershed paper warrants a standalone bilingual deep dive (follow `deep-dives/TEMPLATE.md` strictly, extract original figures with `figures/SOURCES.md`, register in `data/deep-dives.mjs`, and compile via `npm run build:deep-dives`).

### Phase 3 · Structured Data & Documentation Sync

Update files in this exact order so generated artifacts stay deterministic:

1. **`data/updates.mjs`**:
   - Bump `frontierCutoff` to today's ISO date (`YYYY-MM-DD`).
   - Prepend verified new records (newest `date` first) matching the required schema:
     `{ id, date, kind ('paper'|'release'|'survey'|'repo'), name, title, paperId, url, codeUrl?, families: ['F01'..'F13'], route: 'A'..'F', summary: [en, zh], limit: [en, zh] }`.
2. **`data/works.mjs`** *(if promoting Tier-2 works)*:
   - Append verified `w(id, family, date, name, venue, links, 'en finding|zh finding', 'en limit|zh limit')` records.
   - Update version numbers of existing arXiv links only when verified (e.g., `v2` → `v3`).
   - Regenerate offline bilingual casebooks immediately:
     ```sh
     npm run build:casebook
     ```
3. **`data/frontier.mjs`** *(if Tier-3 direction changes apply)*:
   - Ensure every `refs` entry exists in `data/works.mjs` and every `extra` URL is HTTPS.
4. **Homepage & Reference Docs**:
   - **`README.md` & `README.zh-CN.md`**:
     - Refresh the **Frontier Notebook** table (keep the top 8–12 highest-signal recent entries; older ones remain searchable in `#library/all/frontier`).
     - Refresh the **Open-Source Repos & Implementations** table if major new verified codebases shipped.
     - Keep corpus counts (`works.length` curated cases and `frontierUpdates.length` post-survey updates) exact—`scripts/check.mjs` enforces them!
   - **`docs/guide.en.md` & `docs/guide.zh.md`**: Update the timeline summary row if a new historical phase or consensus shift emerged.
   - **`EVIDENCE.md`**: Append a dated incremental audit note recording the discovery cutoff, queries, and verified link checks (never overwrite the Nov 26 seed audit ledger).
   - **`CHANGELOG.md`**, **`CITATION.cff`**, and **`package.json`**: Bump version/date (`YYYY.MM.DD`) and summarize user-visible additions and fixes.

### Phase 4 · Global Repository Audit & Refactoring Pass

Run a fast holistic audit on every `full` or `refactor` execution and fix any concrete defects found:

- [ ] **Build & manifest drift**: Confirm `npm run check:survey`, `npm run check:deep-dives`, and `npm run check:casebook` pass with zero drift.
- [ ] **No hardcoded stale counts or dates**: Grep `assets/app.mjs` and `index.html` for hardcoded numbers (`32`, old month names) that should read dynamically from `works.length`, `frontierUpdates.length`, `frontierCutoff`, `directions.length`, or `deepDives.length`.
- [ ] **Navigation & deep-link integrity**: Verify every `#route` in `README.md`, `README.zh-CN.md`, `docs/`, and `deep-dives/` resolves in `assets/navigation.mjs`.
- [ ] **Web UX & accessibility**: Check `assets/app.mjs` and `assets/style.css` for keyboard focus, ARIA labels, responsive mobile grids (`@media(max-width:760px)`), and external links (`rel="noopener"`).
- [ ] **CI & templates**: Verify `.github/workflows/ci.yml` runs the full `npm run check` suite and matches current Python/Node requirements.
- [ ] **Cleanliness**: Remove any scratch files, stray `.DS_Store`, or dead unused files; never touch unrelated archived artifacts in `survey/` or `wechat/` unless fixing a verified bug.

### Phase 5 · Build, Verify, Commit & Push

1. Run the full build and validation suite from the repository root:
   ```sh
   npm run build
   npm run check
   ```
2. Smoke-test the discovery tool syntax and execution:
   ```sh
   python3 -m py_compile scripts/discover_latest.py scripts/build_survey.py scripts/build_deep_dives.py scripts/audit.py
   ```
3. Serve the static site locally (`npm run serve`) and verify HTTP 200 on `index.html`, `assets/app.mjs`, `data/updates.mjs`, `data/works.mjs`, `data/deep-dives-reader.json`, and `data/survey-reader.json` (and stop the temporary server before finishing).
4. **Commit and push to `origin main` (mandatory after every verified update):**
   - Inspect `git status` and `git diff --stat` to confirm no stray/temporary files are included and `npm run check` has passed with zero errors.
   - Stage changes, create a descriptive commit message summarizing the newly added papers/repos and refactors, and push directly to the remote branch (`git push origin main`) so GitHub Pages and Atlas CI update automatically.
   - Confirm the push succeeded (`git status` clean & up to date with `origin/main`).
5. Summarize clearly for the user:
   - Newly added papers & verified repos (with arXiv/GitHub links and `F`/`A–F` tags);
   - Refactors or bugs fixed;
   - Exact verification commands run, commit hash, and `git push` confirmation.
