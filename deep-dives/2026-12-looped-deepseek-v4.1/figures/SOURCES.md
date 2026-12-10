# Figure Provenance & Attribution — Looped DeepSeek-V4.1

This directory contains one bespoke Atlas architecture schematic and three original figures extracted directly from the `Looped CED` paper (`arXiv:2611.13378v1`) without modifying plotted data or labels:

- **Route B Paper:** Jiaqi Leng, Minshen Zhang, Hao Zhang, et al., *Looping Deeper Without Growing the KV Cache: Recurrent Depth for Causal Encoder–Decoders* (`arXiv:2611.13378v1`, submitted 9 Nov 2026, <https://arxiv.org/abs/2611.13378>). Distributed under arXiv's non-exclusive license; all original figure copyrights remain with the authors.
- **Route A Primary Sources:** Jason Titus, *Looped DeepSeek-V4.1: Making a 552B Frontier Model Smarter and Faster (and Rescuing 1.75-Bit Local Macs)* (<https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/>) & `mlx-stq-trainer` / `dsv41-loop-eval` repositories.

| Local file | Source / Original Figure | PDF Page | Extraction / Creation Method |
|---|---|---|---|
| `deepseek_v41_two_routes.svg` | Atlas bespoke schematic synthesizing the 40-layer DeepSeek-V4.1-Flash CED backbone (`arXiv:2609.19969`), Route A (`v4.1`), and Route B (`Looped CED`) | N/A (original SVG) | Hand-authored standalone SVG (offline-safe, zero CDN fonts) |
| `fig1_looped_ced_overview.png` | `Looped CED` (`arXiv:2611.13378v1`) **Figure 1**: *Where and how to loop a Causal Encoder–Decoder* | p. 2 | 3.5× PDFKit crop from PDF p. 2 |
| `fig4_deepseek_v41_gb200.png` | `Looped CED` (`arXiv:2611.13378v1`) **Figure 4**: *Serving looped DeepSeek-V4.1-Flash on 4×GB200: last-round KV vs. per-round KV* | p. 8 | 3.5× PDFKit crop from PDF p. 8 |
| `fig5_looped_ced_workloads.png` | `Looped CED` (`arXiv:2611.13378v1`) **Figure 5**: *Looped CED at interactive speeds and on real workloads* | p. 10 | 3.5× PDFKit crop from PDF p. 10 |
