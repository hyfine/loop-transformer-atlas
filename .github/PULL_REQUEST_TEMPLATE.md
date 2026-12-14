## Summary

<!-- Describe what papers, repos, deep dives, or refactors this PR introduces. -->

## Evidence & Attribution Checklist

- [ ] Every added URL is HTTPS and verified against the primary source (arXiv, publisher, official author repo/model card).
- [ ] Every numeric claim explicitly states its comparison regime (fixed checkpoint vs separately trained vs equal-token vs equal-FLOPs).
- [ ] Both English and Simplified Chinese (`[en, zh]`) fields are provided and consistent.
- [ ] Pinned November 26 survey archive (`survey/`) integrity is preserved (no unintended edits).
- [ ] No paper PDFs, model weights, or unlicensed third-party figures are added.

## Verification

Run from repository root:

```sh
npm run build
npm run check
```

- [ ] `npm run check` passes with zero errors.
- [ ] Interactive web portal visually checked via `npm run serve` (`http://127.0.0.1:8000/`).
