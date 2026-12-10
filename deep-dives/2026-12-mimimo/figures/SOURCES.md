# Figure Provenance & Attribution — MiMiMo (`arXiv:2612.13385v1`)

All figures in this directory are extracted directly from the original paper without altering plotted data or labels:

- **Paper:** *Scaling Looped Language Models: Regularization and Efficiency in Depth*
- **Authors:** Boyi Zeng, Jianyu Wei, Bo Yang, Zekang Li, Shijie Cao, Zhouhan Lin, Fuli Luo (LLM-Core Xiaomi & LUMIA Lab, Shanghai Jiao Tong University)
- **Version:** `arXiv:2612.13385v1` (Submitted 8 Dec 2026)
- **URL:** <https://arxiv.org/abs/2612.13385v1> (PDF: <https://arxiv.org/pdf/2612.13385v1>, TeX source: <https://arxiv.org/src/2612.13385v1>)
- **License / Terms:** arXiv non-exclusive license to distribute (<http://arxiv.org/licenses/nonexclusive-distrib/1.0/>). All figure copyrights remain with the original authors. Included here strictly for technical review, educational commentary, and research synthesis with full source attribution.

| Local file | Original paper figure | PDF page | Original TeX source asset | Extraction method |
|---|---|---|---|---|
| `fig1_overview.png` | Figure 1 (Overview: parameter efficiency, self-regularization, token efficiency) | p. 1 | `figures/teaser.pdf` | 3.0× PDFKit vector render |
| `fig2_variants.png` | Figure 2 (MiMiMo architecture & compared loop variants) | p. 3 | `figures/loop_variants.tex` | 3.5× PDFKit crop from PDF p. 3 |
| `fig3_sharing.png` | Figure 3 (Three loops in 700B SFT: val loss, held-out loss, DeepSWE) | p. 5 | `figures/sharing.pdf` | 3.0× PDFKit vector render |
| `fig4_design12.png` | Figure 4 (Three loops in 24B 12-layer continued pretraining) | p. 5 | `figures/design12.pdf` | 3.0× PDFKit vector render |
| `fig5_match.png` | Figure 5 (Expert-tied loop vs depth upcycling in 700B SFT) | p. 6 | `figures/match.pdf` | 3.0× PDFKit vector render |
| `fig6_marks.png` | Figure 6 (Seen vs unseen loss & repetition-stratified gains in SFT) | p. 7 | `figures/marks.pdf` | 3.0× PDFKit vector render |
| `fig7_heavy.png` | Figure 7 (Continued pretraining: loop overtakes upcycling; expert weight drift) | p. 8 | `figures/heavy.pdf` | 3.0× PDFKit vector render |
| `fig8_scratch.png` | Figure 8 (From-scratch 12-layer run & 3-run end-of-training summary) | p. 8 | `figures/scratch.pdf` | 3.0× PDFKit vector render |
| `fig9_rollout.png` | Figure 9 (Generated tokens, model requests, and matched-solved token counts) | p. 9 | `figures/rollout.pdf` | 3.0× PDFKit vector render |
| `figA1_arch_full.png` | Figure A.1 (MiMiMo unrolled execution & per-layer expert-tied anatomy) | p. 14 | `figures/arch_full.tex` | 3.5× PDFKit crop from PDF p. 14 |
