// Registry of standalone long-form paper deep dives.
// Adding a new paper here automatically updates the web portal (#deep-dives and #overview)
// and enforces link/figure/bilingual validation in scripts/check.mjs.

export const deepDives = [
  {
    id: 'mimimo',
    date: '2026-12-08',
    name: 'MiMiMo',
    org: 'Xiaomi LLM-Core & SJTU',
    scale: ['708.9B MoE (24B active) · HySparse2', '708.9B MoE（24B 激活）· HySparse2'],
    paperId: 'arXiv:2612.13385v1',
    paperUrl: 'https://arxiv.org/abs/2612.13385v1',
    paperTitle: 'Scaling Looped Language Models: Regularization and Efficiency in Depth',
    families: ['F04', 'F03', 'F07'],
    routes: ['B', 'D'],
    accent: '#eb6834',
    title: [
      'MiMiMo: Scaling Expert-Tied Looped MoE to 700B',
      'MiMiMo：把专家绑定循环 MoE 推上 700B 规模'
    ],
    summary: [
      'First controlled looping study at 700B scale. Executing self-decoder layers L2–L23 twice while tying only the 384 routed experts (98% of block weights) adds just +0.74% parameters, matches +38% depth upcycling across three agent benchmarks, self-regularizes under data repetition (−11% val loss), and cuts generated tokens by 11%–36%.',
      '首次在 700B MoE（HySparse2）上完成的受控循环实验：对 Self-Decoder L2–L23 执行两遍、仅共享 384 个路由专家（占块参数 98%），仅增 +0.74% 参数即追平 +38% 的深度升级；在多轮重复数据下呈现显著结构自正则化（验证 Loss 降 11%），同时将三项 Agent 基准生成 Token 减少 11%–36%。'
    ],
    metrics: [
      ['+0.74% params vs +38% upcycling', '仅增 +0.74% 参数（为 Upcycling 的 1/50）'],
      ['Val loss −11% (0.571 vs 0.643)', '87B SFT 验证 Loss 降 11%（0.571 vs 0.643）'],
      ['DeepSWE 44.0% (+20.9 pp) · −32% tokens', 'DeepSWE 44.0%（+20.9 pp），生成 Token −32%']
    ],
    limit: [
      'Equal-token (not equal-FLOPs) vs Vanilla (69 vs 47 layer executions); fixed T=2; inference latency and Pass-1 global KV memory are not benchmarked.',
      '相对 Vanilla 属于等训练 Token 对比（69 vs 47 层执行）；固定 T=2；未披露真实推理时延与 Pass 1 全局 KV 显存开销。'
    ],
    docs: {
      en: 'deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.en.md',
      zh: 'deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.zh.md',
      sources: 'deep-dives/2026-12-mimimo/figures/SOURCES.md'
    },
    heroFigure: {
      path: 'deep-dives/2026-12-mimimo/figures/fig2_variants.png',
      alt: [
        'MiMiMo architecture and the five compared loop variants (Figure 2 of arXiv:2612.13385v1)',
        'MiMiMo 架构与五种对比循环变体（原论文 arXiv:2612.13385v1 Figure 2）'
      ],
      credit: [
        'Original Figure 2, Zeng et al. (arXiv:2612.13385v1, PDF p. 3). All 10 original figures included in the deep dive.',
        '原论文 Figure 2，Zeng et al.（arXiv:2612.13385v1，PDF 第 3 页）。深读全文共收录全部 10 张原论文图表。'
      ]
    }
  },
  {
    id: 'looped-deepseek-v4.1',
    date: '2026-12-04',
    name: 'Looped DeepSeek-V4.1',
    org: 'Open-Source Community & UCSD / THU / NJU',
    scale: ['552B MoE (16B/8B active) · Asymmetric CED', '552B MoE（16B/8B 激活）· 非对称 CED'],
    paperId: 'arXiv:2611.13378 + v4.1 Blog',
    paperUrl: 'https://arxiv.org/abs/2611.13378',
    paperTitle: 'Looping Deeper Without Growing the KV Cache & Looped DeepSeek-V4.1 v4.1',
    families: ['F07', 'F08'],
    routes: ['D', 'E'],
    accent: '#4ea8de',
    title: [
      'Looped DeepSeek-V4.1: Decoder Retrofit vs Encoder Looped CED',
      'Looped DeepSeek-V4.1：冻结底座解码器改造 vs 编码器原生循环'
    ],
    summary: [
      'Compares two orthogonal routes on the 552B asymmetric Causal Encoder-Decoder: freezing 100% of weights with a 31.5M-parameter (0.0057%) decoder middle-block adapter (L24–L35, LoopCD-Hidden, vLLM CUDA Graphs) versus native encoder looping (L2–L19) with last-round KV sharing (36.8× global KV reduction at T=8).',
      '系统拆解 552B 非对称 CED 底座上的两条正交路线：路线 A 冻结全部原权重，在解码器中段 L24–L35 插入 31.5M（0.0057%）开放通道适配器并原生适配 vLLM CUDA Graph；路线 B 在编码器 L2–L19 原生循环并以末轮 KV 共享在 T=8 下将全局 KV 压缩 36.8×。'
    ],
    metrics: [
      ['Route A: 31.5M params (0.0057%) · frozen 552B', '路线 A：仅 31.5M（0.0057%）参数，100% 冻结底座'],
      ['Route B: 36.8× global KV reduction at T=8', '路线 B：T=8 末轮 KV 共享使全局 KV 降 36.8×'],
      ['Preserves L38–39 DSpark speculative heads', '保留 L38–39 官方 DSpark 投机草稿器']
    ],
    limit: [
      'Route A full-precision 64k benchmark slice has n=53 tasks; Route B 552B tests measure serving memory/throughput rather than 552B looped pretraining quality.',
      '路线 A 的 64k 全精度对照样本量仅 n=53；路线 B 在 552B 上测的是服务显存与吞吐，质量消融在 90M–340M CED 完成。'
    ],
    docs: {
      en: 'deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.en.md',
      zh: 'deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md',
      sources: 'deep-dives/2026-12-looped-deepseek-v4.1/figures/SOURCES.md'
    },
    heroFigure: {
      path: 'deep-dives/2026-12-looped-deepseek-v4.1/figures/deepseek_v41_two_routes.svg',
      alt: [
        'DeepSeek-V4.1-Flash 40-layer asymmetric CED backbone comparing Route A (Decoder L24–35 retrofit) and Route B (Encoder L2–19 Looped CED)',
        'DeepSeek-V4.1-Flash 40 层非对称 CED 底座与两条正交循环路线对照图（路线 A 解码器 L24–35 改造 vs 路线 B 编码器 L2–19 原生循环）'
      ],
      credit: [
        'Dedicated Atlas schematic of DeepSeek-V4.1-Flash (arXiv:2609.19969), Route A (v4.1), and Route B (Looped CED, arXiv:2611.13378). Full guide also embeds Figures 1, 4 & 5 from arXiv:2611.13378.',
        'DeepSeek-V4.1-Flash（arXiv:2609.19969）双路线专属架构图；完整精读另直接嵌入 Looped CED（arXiv:2611.13378）Figure 1、4、5 原论文图表。'
      ]
    }
  }
];
