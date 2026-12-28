// Structured post-snapshot frontier feed (papers, surveys, model releases, and verified open-source repos)
// added after the pinned 2026-11-26 illustrated survey archive (376 papers).
// Maintained incrementally via .github/skills/atlas-maintain/SKILL.md and validated by scripts/check.mjs.

export const frontierCutoff = '2026-12-28';

export const frontierUpdates = [
  {
    id: 'looped-wsp-2612',
    date: '2026-12-24',
    kind: 'paper',
    name: 'Looped Weight-Space Programming (LoopedWSP)',
    title: 'Looped Weight-Space Programming: LLM-Written Transformers for Long Algorithmic Reasoning',
    paperId: 'arXiv:2612.41432v1',
    url: 'https://arxiv.org/abs/2612.41432v1',
    codeUrl: 'https://github.com/mbzuai-oryx/LoopedWSP',
    families: ['F02', 'F11'],
    route: 'A',
    summary: [
      'Has an LLM compile a single deterministic algorithmic step directly into the weights of a 20K-parameter looped Transformer block: solves 100% of Maze-Hard (vs 0% for gradient descent even at 16× width), generalizes up to 100,000×100,000 mazes, and reaches 100% across eight additional algorithmic benchmarks for $1–$37 in tokens each.',
      '让大模型把单步确定性算法直接编译进 20K 参数循环 Transformer 块权重：Maze-Hard 达 100%（同架构梯度下降即使加宽 16 倍仍为 0%），可外推至 10 万×10 万迷宫，并在另 8 项算法基准全达 100%（单任务仅需 $1–$37 词元成本）。'
    ],
    limit: [
      'Applies to exact programmatic algorithms with known step specifications rather than open-domain natural language learning via SGD.',
      '面向步骤规则明确的程序化算法，提供优化与可解释性测试基准，不能直接替代梯度下降学习开放域自然语言。'
    ]
  },
  {
    id: 'good-readers-kv-2612',
    date: '2026-12-24',
    kind: 'paper',
    name: 'Good Readers Can Be Poor Writers (Looped-KV)',
    title: 'Good Readers Can Be Poor Writers: KV Cache Reuse in Looped Language Models',
    paperId: 'arXiv:2612.41143v1',
    url: 'https://arxiv.org/abs/2612.41143v1',
    codeUrl: 'https://github.com/ElementQi/looped-kv',
    families: ['F08'],
    route: 'E',
    summary: [
      'Separates KV reading from KV writing in frozen Ouro and ARLoop (half-KV policy 1133 beats 1222 by +4.4 pts on Ouro’s cache yet trails by −8.0 pts when writing its own), proves 2R−3 exact prefix classes in vLLM, and introduces read-only terminal reuse (RTR-RO: 2.97× faster prefill; 72→24 GiB at 12 passes).',
      '首次在冻结 Ouro 与 ARLoop 上剥离 KV 读策略与写策略（半缓存策略 1133 读原缓存领先 1222 达 +4.4 分，自建缓存反落后 8.0 分），推导 vLLM 中 2R−3 个精确前缀等价类，并提出只读末轮复用 RTR-RO（预填充提速 2.97×，12 轮显存 72→24 GiB）。'
    ],
    limit: [
      'vLLM 8K serving latency halves on short 8-token replies but narrows to 1.04× at 256 output tokens where decode dominates.',
      'vLLM 8K 服务耗时在 8-token 短回复上减半，但在 256-token 长回复下收敛至 1.04×（瓶颈转回解码）。'
    ]
  },
  {
    id: 'ace-music-flash-2612',
    date: '2026-12-24',
    kind: 'release',
    name: 'ACE Music v1 Flash',
    title: 'ACE Music v1 Flash: Loop Is All You Need for SOTA Music Generation',
    paperId: 'arXiv:2612.40640v1',
    url: 'https://arxiv.org/abs/2612.40640v1',
    codeUrl: 'https://acemusic.ai/acemusic-v1-flash/',
    families: ['F12', 'F06'],
    route: 'F',
    summary: [
      'First looped Transformer for streaming text-to-song generation: a 1.95B model reuses 8 middle layers to execute 32 layers per token (with elastic 1/2/3-loop inference) paired with windowed flow-matching audio rendering, beating open baselines on WildSongBench and streaming in ~7s on an RTX 3080 Ti or M5 Max.',
      '首个用于流式文生歌的循环 Transformer：仅 1.95B 参数通过复用 8 个中间层实现每 token 32 层深度（支持 1/2/3 轮弹性推理），搭配流匹配音频解码，在 WildSongBench 击败最强开源基线并在 RTX 3080 Ti / M5 Max 上约 7 秒首播。'
    ],
    limit: [
      'Song-quality comparisons rely on WildSongBench against open baselines; end-to-end streaming latency also depends on the flow-matching renderer and speculative drafter.',
      '音质评测基于 WildSongBench 对比开源基线，端到端首播延迟同时依赖流匹配解码器与投机草拟器。'
    ]
  },
  {
    id: '2dsd-2612',
    date: '2026-12-24',
    kind: 'paper',
    name: '2DSD (Two-Dimensional Speculative Decoding)',
    title: '2DSD: Two-Dimensional Speculative Decoding for Looped Language Models',
    paperId: 'arXiv:2612.35772v2',
    url: 'https://arxiv.org/abs/2612.35772v2',
    codeUrl: 'https://github.com/SqueezeAILab/2DSD',
    families: ['F08'],
    route: 'E',
    summary: [
      'Jointly speculates along both token and recurrent-depth axes using early-loop block drafting, overlapped loop verification, and last-loop KV sharing—preserving exact greedy outputs and sampling distributions while reaching up to 9.0× greedy and 6.7× sampling geomean speedups across loop counts and long contexts.',
      '同时沿 token 轴与循环深度轴做二维投机解码（早轮块草拟 + 重叠循环验证 + 末轮 KV 共享），严格保持贪心输出与采样分布一致，最高取得 9.0× 贪心与 6.7× 采样几何平均加速。'
    ],
    limit: [
      'Integrating last-loop KV cache sharing requires lightweight model adaptation when needed to preserve original quality.',
      '叠加末轮 KV 共享时需视模型情况做轻量微调以保持原分布质量。'
    ]
  },
  {
    id: 'marlin-2612',
    date: '2026-12-23',
    kind: 'paper',
    name: 'Marlin (Recurrent KV Memory)',
    title: 'Marlin: Recurrent KV Memory for Looped Language Models',
    paperId: 'arXiv:2612.39723v1',
    url: 'https://arxiv.org/abs/2612.39723v1',
    families: ['F03', 'F08', 'F10'],
    route: 'B',
    summary: [
      'Resolves the zero-leakage two-hop failure of pretrained looped LMs via parameter-free manifold projection (differentiable soft decoding) into virtual prefix KV slots: brief fine-tuning raises unseen two-hop accuracy from 0.0% to 95.5–99.6% across four open models (83.0% on unseen Wikipedia relations) and runs 6.3–7.0× faster than 24-token CoT on H100.',
      '针对预训练循环模型零泄漏两跳推理 0% 的瓶颈，提出免参数流形投影（可微软解码）写入虚拟前缀 KV 槽位：轻量微调即在四款开源循环模型上将未见两跳准确率从 0.0% 拉升至 95.5–99.6%（未见维基关系达 83.0%），H100 推理较 24-token CoT 快 6.3–7.0 倍。'
    ],
    limit: [
      'Requires brief post-hoc fine-tuning; authors explicitly document remaining limits on GSM8K, CRUXEval, low-data Greek, and unmasked Wikipedia swaps.',
      '仍需短暂后适配微调；作者明确记录了在 GSM8K、CRUXEval、低资源希腊语及未掩码维基替换上的局限。'
    ]
  },
  {
    id: 'polyphase-2612',
    date: '2026-12-23',
    kind: 'paper',
    name: 'Polyphase Looped Language Models',
    title: 'Polyphase Looped Language Models',
    paperId: 'arXiv:2612.39608v1',
    url: 'https://arxiv.org/abs/2612.39608v1',
    families: ['F03', 'F05'],
    route: 'B',
    summary: [
      'Replaces point-estimate loop convergence with K parallel phase-embedded neighborhood states computed in one forward pass and trained via mixture NLL: outperforms Parcae across 140M–1.3B on validation loss, LAMBADA, CORE, ARC/HellaSwag/PIQA/BBH, and post-trained GSM8K/MATH-500 with stable training and faster decoding.',
      '用正弦相位嵌入在单次前向中并行计算 K 个邻域潜状态并优化平均分布负对数似然，替代传统单点收敛；140M–1.3B 全面超越同预算 Parcae，无需额外稳训技巧且生成更快。'
    ],
    limit: [
      'Validated from 140M to 1.3B parameters; computing K parallel phase states increases per-step activation width.',
      '验证规模为 140M–1.3B，并行维护 K 个相位状态会增加单步激活宽度开销。'
    ]
  },
  {
    id: 'reversal-blocking-2612',
    date: '2026-12-23',
    kind: 'paper',
    name: 'Reversal Blocking (CoT Lower Bounds)',
    title: 'Reversal Blocking: Which Steps Must Stay in a Transformer’s Chain of Thought?',
    paperId: 'arXiv:2612.38583v1',
    url: 'https://arxiv.org/abs/2612.38583v1',
    codeUrl: 'https://github.com/smart-pigsy/reversal-blocking-cot',
    families: ['F10', 'F02'],
    route: 'A',
    summary: [
      'Across 31 Transformers (13 families), swapping operation order (lookup vs modular addition) collapses non-CoT accuracy (76.5%→16.0% in looped models) because arithmetic fails to enter a reusable cross-pass state; invoking the arithmetic module early restores zero-token composition and defines structural lower bounds on CoT monitorability.',
      '跨 13 家族 31 款模型揭示“逆序阻塞”：仅交换查表与模加顺序即令循环模型无 CoT 准确率由 76.5% 跌至 16.0%，根源在于算术结果未进入可跨轮复用状态；由此给出思维链必须落纸的步骤下界并开源代码与适配器。'
    ],
    limit: [
      'Controlled synthetic multi-step compositions isolate exact arithmetic vs lookup bottlenecks rather than free-form prose reasoning.',
      '采用受控合成多步任务精确剥离算术与查表瓶颈，不等同于开放自然语言任务的全部推理步骤。'
    ]
  },
  {
    id: 'loopslice-cim-2612',
    date: '2026-12-23',
    kind: 'paper',
    name: 'LoopSlice-CIM (Edge Compute-in-Memory)',
    title: 'LoopSlice-CIM: Cross-Loop Incremental Compute-in-Memory for Looped LLMs',
    paperId: 'arXiv:2612.38614v1',
    url: 'https://arxiv.org/abs/2612.38614v1',
    families: ['F08'],
    route: 'E',
    summary: [
      'Streamed digital SRAM-CIM hardware architecture exploiting cross-loop state convergence via column activation deltas and 4-bit low-bit reuse: cuts 32-loop Huginn-3.5B decode latency by 40.1% (request latency −35.7%) and Nangate45 synthesis area by 43.7%, falling back to bit-exact column slicing on shallow-loop models.',
      '面向端侧流式数字存算一体芯片的跨轮增量硬件架构，结合列激活增量与 4-bit 低位复用：32 轮 Huginn-3.5B 解码延迟降 40.1%、Nangate45 综合面积降 43.7%，浅层循环自动回退至比特精确切片。'
    ],
    limit: [
      'Evaluated via ASIC synthesis (Nangate45 @ 200 MHz) and cycle-level hardware modeling rather than taped-out silicon.',
      '基于 Nangate45 综合与硬件仿真评估，尚未流片实测。'
    ]
  },
  {
    id: 'rank1-placement-2612',
    date: '2026-12-23',
    kind: 'paper',
    name: 'Between-Loop vs Readout Rank-1 Updates',
    title: 'Where to Place a Rank-One Update in a Frozen Looped Language Model',
    paperId: 'arXiv:2612.39444v1',
    url: 'https://arxiv.org/abs/2612.39444v1',
    families: ['F07', 'F10'],
    route: 'D',
    summary: [
      'Fits identical 4,096-parameter rank-one maps on frozen 2-loop Ouro-1.4B across 1,000 sealed addition problems: placing the update between loops reaches 90.33% exact match vs 81.73% before readout (+8.60 pp, 95% CI 6.47–10.77) and 81.40% unmodified.',
      '在冻结两轮 Ouro-1.4B 上做严格对照实验（均仅 4,096 参数秩一映射）：置于两轮之间的精确匹配达 90.33%，显著领先置于读出前的 81.73%（+8.60 pp）与无微调基线 81.40%。'
    ],
    limit: [
      'Evaluated under teacher-forced exact match on a single 1,000-problem addition benchmark; between-loop training takes 1.6× longer due to backprop through pass 2.',
      '仅在 1,000 道加法题的教师强制精确匹配上评测，且轮间放置因需反向传播穿过第二轮而训练耗时多约 1.6×。'
    ]
  },
  {
    id: 'loop-self-assess-2612',
    date: '2026-12-22',
    kind: 'paper',
    name: 'Looping Improves LLM Self-Assessment',
    title: 'Looping Can Improve LLM Self-Assessment',
    paperId: 'arXiv:2612.36998v1',
    url: 'https://arxiv.org/abs/2612.36998v1',
    families: ['F10', 'F06'],
    route: 'A',
    summary: [
      'Across six knowledge and reasoning benchmarks, extra recurrent depth improves accuracy and selectively lowers confidence on incorrect answers (improving calibration and discrimination), whereas longer explicit CoT inflates confidence on both correct and incorrect responses.',
      '跨六项知识与推理基准系统比较循环深度与显式思维链对自我评估的影响：增加循环深度在提准的同时主要压低错误回答的置信度、显著改善校准，而拉长显式 CoT 会同时推高对错回答的盲目自信。'
    ],
    limit: [
      'Work-in-progress preprint; looped LLMs still exhibit residual overconfidence, especially after committing to an answer.',
      '尚为进行中预印本，且循环模型在给出答案后仍存在残余过度自信。'
    ]
  },
  {
    id: 'edge-gpu-ssd-2612',
    date: '2026-12-21',
    kind: 'paper',
    name: 'Energy-Efficient Edge GPU Looped SSD',
    title: 'Enabling DRAM- and Energy-Efficient Pipelined Self-Speculative Decoding of Looped Transformers on an Edge GPU',
    paperId: 'arXiv:2612.34918v1',
    url: 'https://arxiv.org/abs/2612.34918v1',
    families: ['F08'],
    route: 'E',
    summary: [
      'Combines single shared-KV fine-tuning, low-bit early-loop KV with early exit, unified KV subset fetching, and an energy-aware speculation controller: cuts energy/token 2.0–3.5× and DRAM 2.4–3.1× vs LoopCache on Jetson AGX Thor at 32K context with only 0.1–1.3% mean accuracy drop.',
      '组合单份共享 KV 微调、早期低比特 KV + 早退、全轮统一 KV 子集预取与能耗感知投机控制器：在 Jetson AGX Thor 32K 上下文下较 LoopCache 降单 token 能耗 2.0–3.5×、降 DRAM 占存 2.4–3.1×（均分仅降 0.1–1.3%）。'
    ],
    limit: [
      'Requires fine-tuning existing looped checkpoints to share a single KV cache and accepts a 0.1–1.3% accuracy trade-off vs BF16.',
      '需对存量循环模型做单缓存微调，并伴随 0.1–1.3% 的均值精度折损。'
    ]
  },
  {
    id: 'omegaloop-2612',
    date: '2026-12-21',
    kind: 'paper',
    name: 'OmegaLoop',
    title: 'OmegaLoop: Towards Scalable Deep Looping in Language Models',
    paperId: 'arXiv:2612.35519v1',
    url: 'https://arxiv.org/abs/2612.35519v1',
    families: ['F03', 'F04', 'F08'],
    route: 'B',
    summary: [
      'Unified deep-looping recipe combining Cross-Loop Residual (CLR) identity updates, Stochastic Loop Training across all depths per batch, Aggressive Speculative Decoding (ASD), and Shift-Residual Parallel (SRP) decoding; validated on a 4.8B-total / 0.46B-active MoE over 100B tokens.',
      '提出面向可扩展深层循环的统一训练与解码配方：跨轮残差恒等流（CLR）、批内全深度随机循环训练、早期验证激进投机解码（ASD）与移位残差并行解码（SRP），在 4.8B 总参 / 0.46B 激活 MoE（100B token）上完成验证。'
    ],
    limit: [
      'Validated at 4.8B-total / 0.46B-active MoE scale over 100B tokens; large-scale 70B+ scaling and long-context serving latency remain open.',
      '验证规模为 4.8B 总参（0.46B 激活）与 100B token，更大规模与超长上下文服务延迟尚待检验。'
    ]
  },
  {
    id: 'hybrid-postloop-2612',
    date: '2026-12-21',
    kind: 'paper',
    name: 'Post-Training Loops in Hybrid LLMs',
    title: 'Post-Training Loops Work in Hybrid LLMs',
    paperId: 'arXiv:2612.35102v1',
    url: 'https://arxiv.org/abs/2612.35102v1',
    families: ['F07', 'F03', 'F08'],
    route: 'D',
    summary: [
      'Post-training alone trains shared middle layers with a small pass gate (freezing outer layers) on 9B and 27B hybrid LLMs: beats single-pass by +4.8 pp (9B) and +4.7 pp (27B) at exact 1,024 thinking tokens; 27B hits 88.3% vs 86.0% at 65K budget with 50% fewer thinking tokens, and sharing one attention KV on 9B retains 91% of the gain.',
      '仅靠后训练即可在 9B/27B 混合架构 LLM 上激发中段双遍循环（冻结外层、小门控控流）：固定 1,024 思考 token 分别提升 +4.8 / +4.7 个百分点；27B 在 65K 预算达 88.3%（原 86.0%）且思考 token 减半；9B 共享单份注意力 KV 零重训保留 91% 收益。'
    ],
    limit: [
      'Evaluated on hybrid attention/recurrent backbones at fixed two-pass depth; equal-thinking-token controls still execute extra middle-block FLOPs per token.',
      '验证限于混合注意力/循环底座与固定两遍深度；等思考 token 对照下每 token 仍需执行额外中段计算。'
    ]
  },
  {
    id: 'depth-tax-2612',
    date: '2026-12-21',
    kind: 'paper',
    name: 'The Depth Tax (Multilingual Loops)',
    title: 'The Depth Tax: How Looped Language Models Spend Recurrence Across Languages',
    paperId: 'arXiv:2612.35043v1',
    url: 'https://arxiv.org/abs/2612.35043v1',
    families: ['F06', 'F10'],
    route: 'C',
    summary: [
      'Audits Ouro-1.4B/2.6B, Huginn-0125, and retrofitted Llama across 29 languages (FLORES+, Belebele, MultiBLiMP): loops remove 31–71% of non-English loss vs 20–33% for English, yet default argmax exit forfeits 6.0% gain on class-2 languages vs 2.5% on English; per-language thresholds cut worst gap to 0.45% for +7% compute.',
      '横跨 29 种语言评测 Ouro、Huginn 与改造 Llama：循环消除 31–71% 非英语损失（英语 20–33%），但默认早退规则让低资源语言损失 6.0% 深度收益（英语 2.5%）；200 句无标注校准每语言阈值即可把最差差距压至 0.45%（仅 +7% 算力）。'
    ],
    limit: [
      'Low-resource Belebele comprehension (classes 0–2) stays near chance (≤29%) at every depth; extra loops cannot supply missing pretraining knowledge.',
      '低资源语言（0–2 级）在 Belebele 理解上无论循环几轮均接近随机（≤29%），加轮无法弥补预训练语料缺口。'
    ]
  },
  {
    id: 'spectral-overthinking-2612',
    date: '2026-12-20',
    kind: 'paper',
    name: 'Spectral Sharpening & Statistical Overthinking',
    title: 'When Looping Breaks Benign Overfitting: Spectral Sharpening and Statistical Overthinking in Looped Transformers',
    paperId: 'arXiv:2612.33405v1',
    url: 'https://arxiv.org/abs/2612.33405v1',
    codeUrl: 'https://github.com/haonan-xiao/looped-overthinking',
    families: ['F02', 'F05'],
    route: 'A',
    summary: [
      'Identifies a statistical cause of test-time overthinking beyond dynamical instability: short multi-loop training prunes weak spectral tail directions needed to absorb label noise (spectral sharpening), pushing extra test loops toward harmful double-descent interpolation; validated across linear theory, softmax Transformers, and Ouro-1.4B.',
      '揭示测试期“过度思考”的独立统计成因：短多轮训练会修剪用于吸收噪声的弱谱尾方向（谱锐化），使额外测试轮次滑向双下降插值峰值；在线性理论、Softmax Transformer 与 Ouro-1.4B 上均获验证并开源代码。'
    ],
    limit: [
      'Exact spectral-tail proofs apply to looped linear in-context regression; nonlinear LLM validation relies on variance-decomposition probes.',
      '严格解析证明建立在线性上下文回归设定上，非线性大模型侧依赖方差分解探针验证。'
    ]
  },
  {
    id: 'looplattice-2612',
    date: '2026-12-20',
    kind: 'paper',
    name: 'LoopLattice',
    title: 'Pipelining the Loop Lattice: Exact Block-Speculative Decoding for Looped Language Models',
    paperId: 'arXiv:2612.33353v1',
    url: 'https://arxiv.org/abs/2612.33353v1',
    families: ['F08'],
    route: 'E',
    summary: [
      'Training-free pipelined block-speculative decoder reading the deepest available prefix KV with intermediate confidence overrides and final-stage exact in-order commit; improves H100 single-request throughput over best LoopMax rules by +16% on Ouro-1.4B and +26% on Ouro-2.6B.',
      '免训练流水化块投机解码器：读取前缀最深可用 KV，中间阶段按置信度纠错、末阶段保序精确提交；在 H100 上较最优 LoopMax 规则将单请求吞吐再提 +16%（Ouro-1.4B）与 +26%（Ouro-2.6B）。'
    ],
    limit: [
      'Preserves exact greedy autoregressive decoding; under heavy concurrency, a controller must fall back to round-based schedules.',
      '精确等价性针对贪心解码；高并发负载下需由控制器切换回按轮调度。'
    ]
  },
  {
    id: 'cover-text-2612',
    date: '2026-12-19',
    kind: 'paper',
    name: 'Reasoning Under a Cover Text',
    title: 'Reasoning under a cover text: the "last-loop" memory of a looped transformer can make its chain of thought silent about its computation',
    paperId: 'arXiv:2612.32448v1',
    url: 'https://arxiv.org/abs/2612.32448v1',
    families: ['F10', 'F08'],
    route: 'A',
    summary: [
      'Shows that last-loop KV memory with first-loop input injection lets a distilled Dory-4B solve 10–40-step sequential arithmetic under unrelated English cover text (44–45% vs 0% without thought) while J-lens recovers 99–100% of intermediate values in hidden states; per-loop KV and every-loop injection fail to learn this under the same recipe.',
      '在 Dory-4B（首轮注入 + 末轮 KV）上证实模型可在无关英文掩护文本下隐式求解 10–40 步顺序算术（44–45%，无文本 0%），J-lens 可从隐藏状态恢复 99–100% 中间值；同配方下逐轮 KV 与每轮重注入均无法学会。'
    ],
    limit: [
      'Measures ease of learning silent latent CoT under explicit training pressure on arithmetic programs, not spontaneous emergence in off-the-shelf checkpoints.',
      '测试的是特定训练压力下学会“静默隐式思维链”的难易程度，不等于现有开箱模型已自发隐藏推理。'
    ]
  },
  {
    id: 'loopsafedpo-2612',
    date: '2026-12-19',
    kind: 'paper',
    name: 'Depth-Shallow Alignment (LoopSafeDPO)',
    title: 'Depth-Shallow Alignment: Diagnosing Safety Blind Spots in Recurrent-Depth Models',
    paperId: 'arXiv:2612.32260v1',
    url: 'https://arxiv.org/abs/2612.32260v1',
    families: ['F09', 'F10'],
    route: 'A',
    summary: [
      'Diagnoses shallow-depth safety blind spots: depth-restricted DPO leaves d=1 at 12.4% mean ASR vs ≤1.5% at d=2–4. LoopSafeDPO combines all-depth DPO, response-level safety supervision, and zero-init per-depth modulation, cutting worst-case ASR to 4.3% and refusing all 520 AdvBench behaviors at d=1 while retaining deep coding ability.',
      '揭示循环模型的浅层安全盲区：限定深度的 DPO 使 d=1 平均攻击成功率高达 12.4%（d=2–4 为 ≤1.5%）；LoopSafeDPO 联合全深度 DPO、响应级安全损失与零初始化分深度调制，将最差 ASR 降至 4.3% 且在 d=1 拒绝全部 520 条 AdvBench。'
    ],
    limit: [
      'Architecture-conditional effect; safety along the token-length axis and open-ended multi-turn jailbreaks remain open.',
      '效果依赖具体循环架构条件，且 token 长度维度的安全退化仍未完全解决。'
    ]
  },
  {
    id: 'disa-2612',
    date: '2026-12-19',
    kind: 'paper',
    name: 'DISA (Depth-Indexed Safety Audit)',
    title: 'DISA: A Depth-Indexed Safety Audit for Looped Language Models',
    paperId: 'arXiv:2612.32176v1',
    url: 'https://arxiv.org/abs/2612.32176v1',
    families: ['F10'],
    route: 'A',
    summary: [
      'Unified geometric, granularity, and causal-proxy audit across three looped families (Ouro, Huginn/Raven, SenseNova-Loop-9B): harm directions rotate in two stages, and teacher-forced refusal margins can invert free-running ASR (raising margin +3.07 nats while ASR worsens 24%→41%).',
      '横跨全栈（Ouro）、三段式（Huginn）与非均匀切片（SenseNova-Loop-9B）三大循环家族开展分深度安全审计：有害方向呈两阶段旋转，且教师强制拒绝边际可能与自由生成攻击成功率反向变化（边际升 +3.07 nats 但 ASR 从 24% 恶化至 41%）。'
    ],
    limit: [
      'Diagnostic audit protocol rather than a defense; highlights why single-direction linear probes cannot replace end-to-end free-running safety evals.',
      '属于诊断审计协议而非防御训练方案，警示单方向线性探针不能替代自由生成安全评测。'
    ]
  },
  {
    id: 'loop-xpu-2612',
    date: '2026-12-19',
    kind: 'paper',
    name: 'Loop.xpu (Mobile SoC Runtime)',
    title: 'Loop.xpu: Efficient Looped Language Model Inference on Heterogeneous Mobile SoCs',
    paperId: 'arXiv:2612.32117v1',
    url: 'https://arxiv.org/abs/2612.32117v1',
    families: ['F08'],
    route: 'E',
    summary: [
      'Heterogeneous NPU+GPU mobile inference runtime adapting self-speculation to non-uniform NPU costs, sharing branch memory, and asynchronously ranking KV blocks on GPU for sparse early-loop attention: 1.41–2.75× lossless speedup over serial NPU and 1.60–2.02× over LOON on LongBench.',
      '面向异构手机 SoC 的循环模型推理引擎：按 NPU 代价自适应投机、共享分支显存并用 GPU 异步筛选 KV 块供早期稀疏注意力使用；无损模式较串行 NPU 提速 1.41–2.75 倍，近似模式在 LongBench 较 LOON 提速 1.60–2.02 倍。'
    ],
    limit: [
      'Hardware-specific NPU+GPU co-scheduling tested across three compact LoopLMs; higher LongBench speedups use the approximate sparse-KV mode.',
      '依赖特定移动端 NPU+GPU 异构协同，LongBench 更高加速比来自近似稀疏 KV 模式。'
    ]
  },
  {
    id: 'depth-privacy-2612',
    date: '2026-12-18',
    kind: 'paper',
    name: 'Depth Is a Privacy Surface',
    title: 'Depth Is a Privacy Surface: Auditing, Unlearning, and Controlling Privacy in Looped Language Models',
    paperId: 'arXiv:2612.30129v2',
    url: 'https://arxiv.org/abs/2612.30129v2',
    families: ['F10', 'F06'],
    route: 'A',
    summary: [
      'Across five looped models (three families), shows depth itself leaks privacy: trajectory auditor LOOPTRACE beats single-step membership detection by up to +0.060 AUROC; final-step unlearning leaves shallow memorization exposed by early exit; a step-1 HALTING FLOOR cuts adaptive-exit refusal drops from 37 to ≤2 across 273 risky prompts.',
      '在三大家族五款循环模型上揭示“深度即隐私暴露面”：轨迹审计器 LOOPTRACE 比单步成员推断高出最多 +0.060 AUROC；仅在末轮遗忘会残留浅层记忆被早退泄出；首步停机底线策略可将早退导致的拒绝流失从 37 条压至 ≤2 条。'
    ],
    limit: [
      'Even all-step unlearning retains a gap to exact retraining at matched utility; evaluations cover three privacy domains.',
      '即使全轮遗忘在等实用性下仍落后于精确重训，隐私评测范围限定于三个敏感领域。'
    ]
  },
  {
    id: 'sharp-frontiers-2612',
    date: '2026-12-17',
    kind: 'paper',
    name: 'Sharp Parameter-Computation Frontiers',
    title: 'How Much Can Loops Replace Parameters? Sharp Parameter-Computation Frontiers for Looped Neural Networks',
    paperId: 'arXiv:2612.29078v1 (ICLR 2027)',
    url: 'https://arxiv.org/abs/2612.29078v1',
    families: ['F02'],
    route: 'A',
    summary: [
      'Establishes tight worst-case uniform approximation error O((JT)^(-1/d)) for J stored modules and T total calls on unit-Lipschitz functions, plus a matching schedule-order rate O(W^(-1/d)) showing both AABB and ABAB reach the frontier while heavily front-loaded call orders can lose it.',
      'ICLR 2027 录用理论工作：证明 J 个存储模块与 T 次调用的紧致一致逼近前沿为 O((JT)^(-1/d))，并给出依赖调用次序的匹配界 O(W^(-1/d))，解释为何 AABB 与 ABAB 均可触及前沿而前重后轻的分配可能掉出前沿。'
    ],
    limit: [
      'Exact-arithmetic approximation bounds on multi-stage looped ReLU networks; does not model SGD optimization or attention-specific dynamics.',
      '属于精确算术下多阶段循环 ReLU 网络的逼近理论界，不刻画随机梯度优化或注意力动态。'
    ]
  },
  {
    id: 'selfloop-rl-2612',
    date: '2026-12-17',
    kind: 'paper',
    name: 'SelfLoop-RL',
    title: 'SelfLoop-RL: Separating Accuracy Gains from Token Savings in Looped Language Models',
    paperId: 'arXiv:2612.28220v1',
    url: 'https://arxiv.org/abs/2612.28220v1',
    codeUrl: 'https://github.com/shibing624/selfloop-rl',
    families: ['F09', 'F07'],
    route: 'B',
    summary: [
      'Separates accuracy-gaining vs token-saving problems under length-rewarded RL on Ouro-1.4B/2.6B and frozen-backbone Qwen4-35B-A3B recurrence adapters (3 HF checkpoints): on MATH-500 at 4K tokens, 110 problems drive +18.64 pp gain while 390 supply 72% of saved tokens; at 16K tokens Ouro-2.6B uses 31.7% fewer tokens but scores −1.8 pp lower.',
      '在 Ouro-1.4B/2.6B 与冻结底座 Qwen4-35B-A3B 循环适配器（含 3 个 HF 开源权重）上拆解长度奖励 RL 的真实来源：4K 预算下 110 题贡献 +18.64 pp 提分、另 390 题贡献 72% 省 token；放宽至 16K 预算时省 31.7% token 但反降 1.8 分。'
    ],
    limit: [
      'Demonstrates that short-budget RL gains can reverse at larger token budgets (16K) and flags within-baseline grouping bias in prior evaluations.',
      '直接说明短预算下的 RL 提分在长预算（16K）可能反转，并指出复用基线分组导致的评测偏差。'
    ]
  },
  {
    id: 'sinkloop-2612',
    date: '2026-12-16',
    kind: 'paper',
    name: 'SinkLoop',
    title: 'SinkLoop: Aligned Shallow-Prefill KV Reuse for Long-Context Recurrent-Depth Language Models',
    paperId: 'arXiv:2612.26528v2',
    url: 'https://arxiv.org/abs/2612.26528v2',
    codeUrl: 'https://github.com/Joey-Zhang04/SinkLoop',
    families: ['F08'],
    route: 'E',
    summary: [
      'Shows naive shallow-prefill KV reuse fails by draining first-position attention sink mass 21×; pins the first 4 tokens at full depth, applies unmaterialized per-head pre-RoPE scale-shift inside a Triton kernel, and lazily deepens only the 10% attended tokens—cutting prefix KV & prefill FLOPs 63–68% and serving 4× more 8K concurrent requests.',
      '定位浅层预填充 KV 复用失效的根因为首位注意力汇（attention sink）质量流失 21 倍；通过固定前 4 token 全深度、Triton 核内零物化 pre-RoPE 缩放平移与 10% 惰性加深，在 Ouro 与 Huginn 上削减 63–68% 前缀 KV 与预填充 FLOPs 并实现 4× 8K 并发。'
    ],
    limit: [
      'Requires per-checkpoint pre-calibration of scale-shift parameters and identifies a copy-compatibility ceiling at 0.24–0.27 relative key drift.',
      '需对检查点预校准每头缩放平移参数，且相对键漂移超过 0.24–0.27 时复制兼容性会失效。'
    ]
  },
  {
    id: 'loopflash-2612',
    date: '2026-12-16',
    kind: 'paper',
    name: 'LoopFlash',
    title: 'LoopFlash: Multi-Token Self-Drafting and History Reuse for Looped Language Models',
    paperId: 'arXiv:2612.26350v1',
    url: 'https://arxiv.org/abs/2612.26350v1',
    families: ['F08'],
    route: 'E',
    summary: [
      'Applies trained low-rank adapters only at temporary noise positions so shallow loops draft multiple tokens in parallel (4.56 consecutive tokens on Ouro-1.4B) plus history suffix copying, achieving 5.56–13.24× geomean greedy speedups and 2.03–2.51× over LoopSpec across five models.',
      '仅在临时噪声位挂载低秩适配器使浅层循环并行草拟多 token（Ouro-1.4B 平均连续命中 4.56 个），叠加历史后缀复用，跨五款模型取得 5.56–13.24× 贪心解码加速（较 LoopSpec 提速 2.03–2.51×）。'
    ],
    limit: [
      'Requires training noise-position LoRA drafters per target model and reports speedups under greedy decoding.',
      '需针对目标模型训练噪声位 LoRA 草拟器，且实测加速比限定于贪心解码。'
    ]
  },
  {
    id: 'loops-reasoning-2612',
    date: '2026-12-15',
    kind: 'paper',
    name: 'Do Loops Count as Reasoning Steps?',
    title: 'Do Loops Count as Reasoning Steps? On the Nature of Recurrence in Pretrained Looped Language Models',
    paperId: 'arXiv:2612.25599v1',
    url: 'https://arxiv.org/abs/2612.25599v1',
    families: ['F10', 'F06'],
    route: 'A',
    summary: [
      'Mechanistic study of open-weight LoopLMs: later loops boost the existing top token (42–68%) far more than changing it (3–22%); at matched compute, longer CoT beats extra loops, though loops still help under strict length budgets and by building representations for future tokens.',
      '对开源循环模型的机理干预研究发现：后续轮次主要强化已有首选 token（42–68%）而非改写预测（3–22%）；等算力下延长显式 CoT 仍优于加轮，但循环在受限输出长度下及为后续 token 构建表征方面具备独特优势。'
    ],
    limit: [
      'Evaluated on current open-weight pretrained checkpoints; reflects today’s training recipes rather than an inherent upper bound on latent reasoning.',
      '结论基于现有开源预训练权重，反映当前训练范式而非隐式循环推理的理论上限。'
    ]
  },
  {
    id: 'helixloop-2612',
    date: '2026-12-15',
    kind: 'paper',
    name: 'HelixLoop',
    title: 'HelixLoop: Scaling Looped Transformers with Loop Transition Blocks',
    paperId: 'arXiv:2612.24497v1',
    url: 'https://arxiv.org/abs/2612.24497v1',
    families: ['F03', 'F05'],
    route: 'B',
    summary: [
      'Adds lightweight Loop Transition Blocks at pass exits alongside Attention Residuals to form a read-write dual stream: at 370M, its 36-layer local variant nearly matches 48-layer ARLoop-SW validation loss while cutting FLOPs 22.6%, KV cache 25%, and decode latency 14.4%, keeping 100% 2k Passkey recall.',
      '在每轮出口加入轻量循环过渡块并与 Attention Residuals 构成读写双流：370M 下 36 层局部变体以省 22.6% FLOPs、25% KV 与 14.4% 解码延迟追平 48 层 ARLoop-SW，且保持 100% 2k Passkey 召回。'
    ],
    limit: [
      'Pretraining ablations are up to 370M parameters; core-depth vs recurrent-boundary trade-off must be re-tuned for larger cores.',
      '预训练消融止于 370M 规模，更大共享核下的局部/循环边界选型需重新校准。'
    ]
  },
  {
    id: 'looped-diffusion-carry-2612',
    date: '2026-12-15',
    kind: 'paper',
    name: 'Don’t Restart the Loop (Looped Diffusion LMs)',
    title: 'Don’t Restart the Loop: Carrying State in Looped Diffusion Language Models',
    paperId: 'arXiv:2612.24815v1',
    url: 'https://arxiv.org/abs/2612.24815v1',
    families: ['F03', 'F13'],
    route: 'B',
    summary: [
      'Studies 1.3B looped masked-diffusion LMs and couples horizontal carries (passing masked hidden states across denoising steps) with vertical carries (resuming inner loops from the previous step’s end state), achieving the best unconditional and GSM8K quality at lower cost per denoising step.',
      '在最高 1.3B 参数循环掩码扩散语言模型上联合水平状态延续（跨去噪步）与垂直状态延续（延续上步内循环终态），以更低单步成本取得最优无条件生成与 GSM8K 表现。'
    ],
    limit: [
      'Specific to doubly-iterative masked diffusion LMs; autoregressive models do not share the outer denoising-step axis.',
      '专用于具备“去噪步×内循环”双重迭代的掩码扩散语言模型，不直接适用于纯自回归解码。'
    ]
  },
  {
    id: 'deltaloop-2612',
    date: '2026-12-14',
    kind: 'paper',
    name: 'DeltaLoop',
    title: 'DeltaLoop: Controlling Residual Writes in Looped Transformers',
    paperId: 'arXiv:2612.22671v1',
    url: 'https://arxiv.org/abs/2612.22671v1',
    families: ['F05', 'F03'],
    route: 'B',
    summary: [
      'Shows selective residual routing under weight sharing causes norm spikes and directional collapse; adding <0.1% write control (normalize attention context, soft-erase prior-pass overlap, bounded per-head gate) matches a 1.5×-compute standard looped model across IsoFLOPs scaling.',
      '发现权重共享叠加选择性残差读取会引发范数尖峰与方向坍塌；引入不足 0.1% 参数的写入控制（归一化、软擦除上轮重叠与每头有界门控）在 IsoFLOPs 扩展实验中追平 1.5× 算力的标准循环模型。'
    ],
    limit: [
      'Requires architectural write-control gating during pretraining rather than drop-in conversion of frozen models.',
      '属于预训练期架构改动，需从头训练而非零改造适配已有检查点。'
    ]
  },
  {
    id: 'survey-pe2its-2612',
    date: '2026-12-14',
    kind: 'survey',
    name: 'Looped Transformers: Parameter Efficiency to Test-Time Scaling',
    title: 'Looped Transformers: From Parameter Efficiency to Inference-Time Scaling',
    paperId: 'arXiv:2612.21644v4',
    url: 'https://arxiv.org/abs/2612.21644v4',
    families: ['F01', 'F02', 'F10'],
    route: 'A',
    summary: [
      'Cross-domain survey (language, vision, multimodal, embodied) contrasting operation composition against iterative refinement, explaining why supervising every loop toward the final target helps refinement yet harms generalization to longer operation chains.',
      '横跨语言、视觉、多模态与具身控制的独立综述，核心区分“算子组合”与“迭代细化”两类中间态用途，阐明为何逐轮监督最终答案有助于细化却会损害长链条组合泛化。'
    ],
    limit: [
      'Independent external survey; its synthesis complements rather than merges with this Atlas’s 376-paper F01–F13 workbook.',
      '独立外部综述，其框架作为补充对照，不与本图谱 376 篇 F01–F13 主库合并计数。'
    ]
  },
  {
    id: 'sae-repair-2612',
    date: '2026-12-14',
    kind: 'paper',
    name: 'Shared Feature Space & Loop Repair (SAE)',
    title: 'Looped Transformers Share One Feature Space and Repair Removed Features',
    paperId: 'arXiv:2612.21288v1',
    url: 'https://arxiv.org/abs/2612.21288v1',
    families: ['F10', 'F12'],
    route: 'A',
    summary: [
      'Comparing Ouro-1.4B and protein recAMPLIFY-1m against non-looped controls: one sparse autoencoder covers all loops, and the next loop’s MLPs actively rewrite ablated features (only 23%/14% of removal persists vs 83%/98% in non-looped models), requiring all-iteration ablation for causal interventions.',
      '对照文本模型 Ouro-1.4B 与蛋白质模型 recAMPLIFY-1m：单一 SAE 即可覆盖所有循环轮次，且下一轮 MLP 会主动修复被擦除的特征（擦除后仅 23%/14% 保持缺失，非循环模型为 83%/98%），因果干预必须跨全部轮次同步执行。'
    ],
    limit: [
      'Tested on two 1M–1.4B pretrained looped models; behavior under non-strict sharing (e.g., per-pass LoRA or unshared attention) remains to be checked.',
      '在两款 1M–1.4B 严格权重共享模型上验证，放松共享（如逐轮 LoRA）时的修复强度待测。'
    ]
  },
  {
    id: 'loopserve-2612',
    date: '2026-12-13',
    kind: 'paper',
    name: 'LoopServe',
    title: 'LoopServe: Efficient Serving of Looped Language Models at Loop-Step Granularity',
    paperId: 'arXiv:2612.20507v1',
    url: 'https://arxiv.org/abs/2612.20507v1',
    families: ['F08', 'F06'],
    route: 'E',
    summary: [
      'Inserts a dedicated intra-token Step Layer with declarative loop specs, bucketed wave dispatch, and zero-copy 2D KV translation: raises active GPU kernel time to 77–90% and delivers 2.0× geomean higher request rate than loop-sglang and 2.7× over patched vLLM at matched latency across four LoopLMs.',
      '在 Token 层之下引入专属步级（Step Layer）调度层、声明式循环规约与零拷贝 2D KV 翻译：将 GPU 活跃核占比提至 77–90%，同等延迟下请求承载率较 loop-sglang 提升 2.0×、较补丁版 vLLM 提升 2.7×。'
    ],
    limit: [
      'System gains depend on heterogeneous/adaptive loop workloads where naive inter-token batching suffers 36–76% bubble loss.',
      '系统收益主要针对异构或自适应深度负载（朴素 token 级批处理存在 36–76% 气泡浪费）。'
    ]
  },
  {
    id: 'safeloop-2612',
    date: '2026-12-11',
    kind: 'paper',
    name: 'Refusal Beyond Training Depth (SafeLoop)',
    title: 'Refusal Beyond Training Depth: Representation-Behavior Dissociation in Looped Language Models',
    paperId: 'arXiv:2612.18672v2',
    url: 'https://arxiv.org/abs/2612.18672v2',
    families: ['F10', 'F05'],
    route: 'A',
    summary: [
      'Shows representation-behavior dissociation beyond training depth: in Ouro-1.4B at 16 loops, raw refusal stays 72.0% yet effective non-degenerate refusal plunges 71.0%→7.5% as refusal directions drift; training-free SafeLoop restores +31.5 pp at 16 loops and +29.0 pp at 24 loops.',
      '揭示超训练深度下的拒绝表征-行为解离：Ouro-1.4B 推至 16 轮时表观拒绝率仍为 72.0%，但有效（非退化）拒绝率由 71.0% 骤降至 7.5%；免训练激活锚定 SafeLoop 在 16/24 轮分别恢复 +31.5 / +29.0 个百分点。'
    ],
    limit: [
      'Smaller gains on converted models and can introduce high-projection repetition or over-refusal; bounded by underlying generation stability.',
      '在存量改造模型上收益较小，且可能伴随高投影重复或过度拒绝，受限于底座生成稳定性。'
    ]
  },
  {
    id: 'flashloop-code-2612',
    date: '2026-12-11',
    kind: 'repo',
    name: 'FlashLoop (Code Release)',
    title: 'FlashLoop: Fast and Memory-Efficient Looped Transformers via Lazy Updates',
    paperId: 'arXiv:2609.29812',
    url: 'https://arxiv.org/abs/2609.29812',
    codeUrl: 'https://github.com/Superone77/FlashLoop',
    families: ['F08', 'F07'],
    route: 'E',
    summary: [
      'Official open-source implementation released and merged upstream: training-free cross-loop token-sparse lazy updates, sparse attention, and KV-residual quantization.',
      '官方开源代码正式发布并合入上游索引：提供免训练跨轮 token 稀疏惰性更新、稀疏注意力与 KV 残差量化实现。'
    ],
    limit: [
      'Training-free approximation; accuracy-speedup trade-off depends on threshold calibration per checkpoint.',
      '属于免训练近似加速，精度与速度权衡依赖不同检查点的阈值校准。'
    ]
  },
  {
    id: 'depth-no-comp-2612',
    date: '2026-12-10',
    kind: 'paper',
    name: 'Depth Without Composition',
    title: 'Depth Without Composition: Why Pretrained Looped Language Models Fail Latent Two-Hop Reasoning',
    paperId: 'arXiv:2612.17704v1',
    url: 'https://arxiv.org/abs/2612.17704v1',
    families: ['F10', 'F02'],
    route: 'A',
    summary: [
      'Across 52,827 real-fact queries on Ouro-1.4B/2.6B and Huginn-3.5B, extra loops boost single-hop recall but fail latent two-hop composition because loops recompute from prompt tokens instead of chaining prior bridge states.',
      '在 Ouro-1.4B/2.6B 与 Huginn-3.5B 的 52,827 条事实查询上证实：加轮提高单跳回忆但无法缩小隐式两跳组合鸿沟，原因是各轮仍从提示词重算而非接力上一轮的桥接状态。'
    ],
    limit: [
      'Diagnoses current pretrained looped checkpoints; does not rule out composition under new cross-loop training objectives.',
      '诊断对象为现有预训练循环权重，未否定未来显式状态接力训练目标的可行性。'
    ]
  },
  {
    id: 'loopexit-2612',
    date: '2026-12-10',
    kind: 'paper',
    name: 'LoopExit',
    title: 'LoopExit: Prefill Early Exit with Cache Sharing for Looped Transformers',
    paperId: 'arXiv:2612.17080v1',
    url: 'https://arxiv.org/abs/2612.17080v1',
    families: ['F08', 'F04'],
    route: 'E',
    summary: [
      'Exits prompt prefill midway with shared midpoint KV and a local window w while keeping R rounds for decode; achieves 1.92–1.98× 128K TTFT speedups and +2.78/+1.33 gains on 51B KDA / 69B MLA looped MoEs.',
      '预填充在中段提前退出并共享中段 KV 与局部窗口 w，解码保留完整 R 轮；128K 上下文首字延迟提速 1.92–1.98 倍，并在 51B KDA / 69B MLA 循环 MoE 上提升 +2.78 / +1.33 分。'
    ],
    limit: [
      'Accelerates prefill and halves persistent KV without removing serial R-round decode latency.',
      '显著压缩预填充计算与常驻 KV，但解码期逐 token 仍需串行经过 R 轮。'
    ]
  },
  {
    id: 'mixloop-2612',
    date: '2026-12-09',
    kind: 'paper',
    name: 'MixLoop',
    title: 'MixLoop: Mixed-Depth Serving of Looped Language Models via Model-System Co-Design',
    paperId: 'arXiv:2612.15467v1',
    url: 'https://arxiv.org/abs/2612.15467v1',
    families: ['F08', 'F06'],
    route: 'E',
    summary: [
      'Trains depth-specific LoRA adapters per target recurrence depth co-designed with loop-level scheduling and depth-aware KV memory management, reaching up to 2.36× throughput on heterogeneous-budget workloads.',
      '面向异构预算请求协同设计分深度 LoRA 适配器、轮级调度器与深度感知显存管理，混合深度并发吞吐最高提升 2.36 倍并降低延迟。'
    ],
    limit: [
      'Requires per-depth LoRA adapters and targets concurrent heterogeneous-budget serving batches.',
      '依赖各目标深度的独立 LoRA 适配器，收益场景聚焦于混合预算并发服务。'
    ]
  },
  {
    id: 'loopdas-2612',
    date: '2026-12-09',
    kind: 'paper',
    name: 'LoopDAS',
    title: 'LoopDAS: Delta-Guided Activation Sparsity for Efficient Inference in Looped Language Models',
    paperId: 'arXiv:2612.15005v1',
    url: 'https://arxiv.org/abs/2612.15005v1',
    families: ['F08'],
    route: 'E',
    summary: [
      'Training-free delta-guided cross-loop activation sparsity with orthogonal difference calibration rotations: retains 62.77% vs 62.80% dense accuracy on Huginn at 60% sparsity with 1.228–1.457× A100 decoding speedups.',
      '免训练增量引导跨轮激活稀疏与正交差异校准旋转：Huginn 在 60% 稀疏度下保持 62.77%（稠密 62.80%）零样本均分，A100 自定义算子解码提速 1.228–1.457 倍。'
    ],
    limit: [
      'Requires dense calibration trajectories and custom sparse GEMM kernels to convert sparsity into wall-clock speedup.',
      '需要稠密校准轨迹与自定义稀疏算子才能把激活稀疏兑现为实测时延收益。'
    ]
  },
  {
    id: 'dmo-2612',
    date: '2026-12-09',
    kind: 'paper',
    name: 'Direct Mixture Optimization (DMO)',
    title: 'Direct Mixture Optimization: Your Looped Language Model is Secretly a Finite Mixture Model',
    paperId: 'arXiv:2612.14712v1',
    url: 'https://arxiv.org/abs/2612.14712v1',
    families: ['F06', 'F05'],
    route: 'C',
    summary: [
      'Minimizes exact finite-mixture NLL over depth exit distributions instead of expected cross-entropy, improving perplexity, adaptive depth allocation, and exit-depth KV reuse fidelity.',
      '把深度退出头与各轮预测视为有限混合模型并直接最小化混合负对数似然，替代期望交叉熵，改善困惑度、自适应深度分配与退出深度 KV 复用保真度。'
    ],
    limit: [
      'Evaluated on 80M–135M models; billion-scale training dynamics remain to be tested.',
      '目前在 80M–135M 规模验证，十亿级以上模型效果尚待验证。'
    ]
  },
  {
    id: 'mimimo-2612',
    date: '2026-12-08',
    kind: 'paper',
    name: 'MiMiMo (708.9B MoE)',
    title: 'Scaling Looped Language Models: Regularization and Efficiency in Depth',
    paperId: 'arXiv:2612.13385v1',
    url: 'https://arxiv.org/abs/2612.13385v1',
    families: ['F04', 'F03', 'F07'],
    route: 'B',
    summary: [
      'First controlled 700B MoE looping study (Xiaomi & SJTU): expert-tied loop over L2–L23 (+0.74% params) matches +38% depth upcycling on 3 agent benchmarks, cuts val loss by 11% under repetition, and trims generated tokens by 11%–36%.',
      '小米与上海交大首次 700B MoE 受控循环实验：专家绑定循环（+0.74% 参数）追平 +38% 深度升级，多轮重复数据验证 Loss 降 11%，Agent 生成 Token 减少 11%–36%。'
    ],
    limit: [
      'Equal-token (not equal-FLOPs) vs vanilla; fixed T=2; serving latency and Pass-1 KV memory unmeasured.',
      '相对 Vanilla 为等训练 Token 对比；固定 T=2；未评测真实服务延迟与首遍全局 KV 开销。'
    ]
  },
  {
    id: 'depth-not-enough-2612',
    date: '2026-12-08',
    kind: 'paper',
    name: 'Depth Is Not Enough',
    title: 'Depth Is Not Enough: Compositional Generalization in Looped Transformers',
    paperId: 'arXiv:2612.12889v1',
    url: 'https://arxiv.org/abs/2612.12889v1',
    families: ['F02', 'F10'],
    route: 'A',
    summary: [
      'Controlled DAG task ladder shows looped Transformers extrapolate only when operands lie at fixed offsets and fail once operand positions vary; fixing attention routing repairs extrapolation whereas adding depth does not.',
      '通过 DAG 组合任务阶梯证明：循环 Transformer 仅在操作数偏移固定时外推，位置变化即坍塌；修正注意力定位可修复外推，增加轮数无效。'
    ],
    limit: [
      'Synthetic DAG benchmarks (plus 3.5B pretrained looped test); specifically isolates syntax-inference limits.',
      '采用合成 DAG 基准（含 3.5B 预训练循环模型测试），聚焦句法定位瓶颈。'
    ]
  },
  {
    id: 'frozen-kv-theory-2612',
    date: '2026-12-08',
    kind: 'paper',
    name: 'Expressivity Gains & Frozen-KV Bottlenecks',
    title: 'Expressivity Gains and Frozen-KV Bottlenecks in Looped Transformers',
    paperId: 'arXiv:2612.12433v1',
    url: 'https://arxiv.org/abs/2612.12433v1',
    families: ['F02', 'F08'],
    route: 'A',
    summary: [
      'Establishes a formal communication-complexity separation between standard LT and frozen-KV LT (k vs ⌈log2(k+1)⌉ loops on k-hop pointer chasing) and shows initial contextualizing LT loops before freezing halve remaining sequential steps.',
      '建立标准循环与冻结 KV 循环的通信复杂度严格分离（k 跳指针追踪需 k 轮 vs ⌈log2(k+1)⌉ 轮），并证明冻结前先做若干上下文更新轮可逐轮减半后续串行步数。'
    ],
    limit: [
      'Finite-precision theoretical analysis and controlled tasks; production LLM trade-offs also depend on memory bandwidth.',
      '属于有限精度理论分析与受控任务验证，生产大模型权衡还受显存带宽制约。'
    ]
  },
  {
    id: 'loopvim-2612',
    date: '2026-12-07',
    kind: 'paper',
    name: 'LoopViM (Visual Memory)',
    title: 'LoopViM: Looped Visual Memory Transformer',
    paperId: 'arXiv:2612.11715v2',
    url: 'https://arxiv.org/abs/2612.11715v2',
    codeUrl: 'https://github.com/Inception3D/LoopViM',
    families: ['F12', 'F08'],
    route: 'F',
    summary: [
      'Maintains a compact persistent visual working memory jointly updated with dense features across loops; matches full-attention recurrent 3D reconstruction (DVLT) with 4.7× less compute (or +37.8% mean score at equal compute) and 3–12× runtime speedups at 1,000 views.',
      '以持久紧凑的视觉工作记忆替代全图跨轮注意力并与稠密特征协同更新；在多视角 3D 重建上以 4.7× 更低算力追平全注意力循环基线 DVLT（等算力均分高 +37.8%），1,000 视角实测提速 3–12 倍。'
    ],
    limit: [
      'Validated on multi-view 3D visual reconstruction; memory capacity vs fine-grained detail trade-off must be tuned per visual task.',
      '验证场景集中于多视角 3D 重建，工作记忆容量与局部细节保真度的权衡需按任务调优。'
    ]
  },
  {
    id: 'looped-dsv41-2612',
    date: '2026-12-04',
    kind: 'release',
    name: 'Looped DeepSeek-V4.1 (v4.1)',
    title: 'Looped DeepSeek-V4.1: Frozen-Base 552B Decoder Retrofit & Multi-Engine Serving',
    paperId: 'v4.1 Open Release',
    url: 'https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/',
    codeUrl: 'https://github.com/jasontitus/mlx-stq-trainer',
    families: ['F07', 'F08'],
    route: 'D',
    summary: [
      'Freezes 100% of 552B DeepSeek-V4.1-Flash weights and trains a 31.5M (0.0057%) decoder middle-block adapter (L24–L35) with vLLM CUDA Graphs, MLX/Apple Silicon and evaluation kit.',
      '100% 冻结 552B DeepSeek-V4.1-Flash 原权重，在 L24–L35 训练 31.5M（0.0057%）循环适配器，提供 vLLM CUDA Graph 插件、多端推理移植与开源评测套件。'
    ],
    limit: [
      'Full-precision 64k benchmark slice has n=53 tasks; independent audit notes high variance on small coding slices.',
      '全精度 64k 对照样本量仅 n=53，独立审计提示小样本编程子集方差较高。'
    ]
  },
  {
    id: 'ced-loop-2612',
    date: '2026-12-04',
    kind: 'paper',
    name: 'CED-Loop',
    title: 'CED-Loop: Depth Looping for Memory-Bound Decoder Inference',
    paperId: 'arXiv:2612.07005v1',
    url: 'https://arxiv.org/abs/2612.07005v1',
    families: ['F08', 'F03'],
    route: 'E',
    summary: [
      'Consolidates CED decoder layers into fewer physical blocks executed r times in place with step-specific norms/scalers while reusing the single encoder-decoder global KV projection, cutting decoder weight reads r-fold with KV invariant to r.',
      '将 CED 解码器独立层压缩为原地循环 r 次的共享物理块并搭配步级归一化/缩放，同时复用编解码边界单一全局 KV，在 KV 与 r 无关的前提下将解码器权重访存降至 1/r。'
    ],
    limit: [
      'Targets memory-bandwidth-bound PD-disaggregated decode tails rather than compute-bound prefill.',
      '主要优化 PD 分离架构下受显存带宽限制的解码尾部，而非计算密集型预填充。'
    ]
  },
  {
    id: 'shallow-rft-2612',
    date: '2026-12-02',
    kind: 'paper',
    name: 'Shallow Training, Deep Gains',
    title: 'Shallow Training, Deep Gains: Scaling Reward Fine-Tuning Across Depths in Looped Models',
    paperId: 'arXiv:2612.03067v1',
    url: 'https://arxiv.org/abs/2612.03067v1',
    families: ['F09', 'F03'],
    route: 'B',
    summary: [
      'Evaluates Looped-DiT, Ouro, Dory, Huginn, SenseNova-Loop and LoopVL, showing shallow reward fine-tuning outperforms full-depth training under matched wall-time budgets and generalizes to deeper inference passes.',
      '跨 Looped-DiT、Ouro、Dory、Huginn、SenseNova-Loop 与 LoopVL 六大开源循环模型验证：等训练时长下浅层奖励微调优于全深度微调，且收益可外推至更深推理轮次。'
    ],
    limit: [
      'Requires shallow rollouts to carry usable reward variance; ineffective when shallow depth collapses.',
      '要求浅层采样具备有效奖励区分度，若浅层输出坍塌则无法传递梯度信号。'
    ]
  },
  {
    id: 'dla-2612',
    date: '2026-12-02',
    kind: 'paper',
    name: 'DLA (Decomposed Latent Attention)',
    title: 'DLA: Decomposed Latent Attention for Looped Language Models',
    paperId: 'arXiv:2612.02990v2',
    url: 'https://arxiv.org/abs/2612.02990v2',
    families: ['F08'],
    route: 'E',
    summary: [
      'Stores full-dimensional cross-loop KV mean plus low-dimensional contrast codes (with sliding-window exact variant DLA-SW), cutting resident memory by 23.5% vs LLA and raising 12-setting average scores by +2.29 points on Ouro-1.4B and Huginn-3.5B.',
      '存储跨轮 KV 全维均值并把轮间差异压缩为低维对比码（及滑窗精确变体 DLA-SW），在 Ouro-1.4B 与 Huginn-3.5B 上较 LLA 降常驻显存 23.5% 且 12 组评测均分提升 +2.29 分。'
    ],
    limit: [
      'Evaluated on 1.4B–3.5B models with fixed cache hyperparameters; on-demand KV reconstruction adds decode compute.',
      '评测限于 1.4B–3.5B 模型与固定缓存超参，按需重建 KV 会带来额外解码算力开销。'
    ]
  },
  {
    id: 'final-loop-mixtures-2612',
    date: '2026-12-02',
    kind: 'paper',
    name: 'Loop Deeper or Branch Wider?',
    title: 'Loop Deeper or Branch Wider? Final-Loop Mixtures for Looped Language Models',
    paperId: 'arXiv:2612.04683v1',
    url: 'https://arxiv.org/abs/2612.04683v1',
    families: ['F03', 'F04'],
    route: 'B',
    summary: [
      'Documents diminishing perplexity returns of extra loops with scale (4.9% at 150M vs 1.1% at 500M from 2→3 loops) and compares branching wider at the final loop against looping deeper.',
      '量化了模型放大后增加循环轮数的边际递减效应（2→3 轮困惑度降幅从 150M 的 4.9% 缩至 500M 的 1.1%），并对照“继续加轮”与“末轮分支加宽”。'
    ],
    limit: [
      'Controlled scaling experiments up to 500M parameters; behavior at 10B+ MoE scale remains open.',
      '受控扩展实验止于 500M 参数，百亿级以上 MoE 的分界点尚未验证。'
    ]
  },
  {
    id: 'tala-2611',
    date: '2026-11-29',
    kind: 'paper',
    name: 'TALA (Shared Token Latents)',
    title: 'Breaking the KV Cache Bottleneck in Looped Transformers with Shared Token Latents',
    paperId: 'arXiv:2611.39694v2',
    url: 'https://arxiv.org/abs/2611.39694v2',
    codeUrl: 'https://github.com/ddshif/TALA',
    families: ['F08', 'F03'],
    route: 'E',
    summary: [
      'Shares a single token-derived base latent across all physical layers and recursions plus compact stage latents: 12× KV compression and 46.7% fewer FLOPs vs MLA looped baseline at matched KV in 1.2B/100B-token pretraining.',
      '全层与全轮次共享一份词嵌入导出的基础潜向量并叠加紧凑阶段潜向量：实现 12 倍 KV 压缩，1.2B/100B token 等 KV 预训练较 MLA 循环基线省 46.7% FLOPs。'
    ],
    limit: [
      'Architectural pretraining design; requires training TALA projections rather than retrofitting frozen checkpoints.',
      '属于预训练架构设计，需要原生训练潜在投影，不能直接免训练改造存量权重。'
    ]
  },
  {
    id: 'loopahead-2611',
    date: '2026-11-29',
    kind: 'paper',
    name: 'LoopAhead',
    title: 'Meet the Future Halfway: Foresight-Guided Speculative Decoding for Looped Transformers',
    paperId: 'arXiv:2611.40037v1',
    url: 'https://arxiv.org/abs/2611.40037v1',
    codeUrl: 'https://github.com/whucs21Mzy/loopahead',
    families: ['F08'],
    route: 'E',
    summary: [
      'Training-free online draft automaton + block wavefront speculative pipeline using early bonus logits; delivers 3.75–7.97× average greedy decoding speedups over SGLang across six models and five benchmarks.',
      '免训练在线草稿自动机与块波前投机流水线，借助早期 bonus logits 跨六款模型、五项基准取得 3.75–7.97 倍平均贪心解码加速（对比 SGLang 自回归）。'
    ],
    limit: [
      'Benchmarked under greedy decoding against SGLang autoregressive looped decoding.',
      '实测基准限定于贪心解码对比 SGLang 自回归循环推理。'
    ]
  },
  {
    id: 'looped-wam-2611',
    date: '2026-11-26',
    kind: 'paper',
    name: 'Looped-WAM',
    title: 'Looped-WAM: Efficient Robotic Manipulation via Looped World Action Modeling',
    paperId: 'arXiv:2611.36219v1',
    url: 'https://arxiv.org/abs/2611.36219v1',
    families: ['F12', 'F06'],
    route: 'F',
    summary: [
      'Parameter-efficient robotic World Action Model using a shared looped Transformer with adaptive test-time depth; reduces robot execution steps across LIBERO-Plus, RoboTwin 2.0, and real-world manipulation.',
      '将共享权重循环 Transformer 与推理期自适应深度引入机器人世界动作模型（WAM），在 LIBERO-Plus、RoboTwin 2.0 与真机操作中兼顾参数紧凑与更少执行步数。'
    ],
    limit: [
      'Evaluated on tabletop manipulation suites; trades extra inner loop compute per action for fewer outer steps.',
      '评测限于桌面操作场景，以更高的单步内部计算换取更少外层执行步。'
    ]
  },
  {
    id: 'survey-ati-2611',
    date: '2026-11-26',
    kind: 'survey',
    name: 'Unified Looped Transformers Survey',
    title: 'Looped Transformers: Architecture, Training, and Inference',
    paperId: 'arXiv:2611.35712v2',
    url: 'https://arxiv.org/abs/2611.35712v2',
    codeUrl: 'https://github.com/ngocdaobao/Awesome-Looped-Transformers',
    families: ['F01', 'F03', 'F08'],
    route: 'A',
    summary: [
      '39-page independent survey with an official 109-paper GitHub companion catalog organizing looped Transformers along architecture, training, and inference axes with a constraint-based evaluation framework.',
      '39 页独立综述及官方配套 GitHub 文献库，从架构、训练、推理三条主轴统一梳理循环 Transformer，并提出面向具体约束的选型与评测框架。'
    ],
    limit: [
      'Independent external survey; its taxonomy and counts are kept separate from this Atlas’s 376-paper F01–F13 workbook.',
      '属于独立外部综述，其分类与论文计数不与本图谱 376 篇 F01–F13 主库混并。'
    ]
  },
  {
    id: 'looptitan-2611',
    date: '2026-11-25',
    kind: 'paper',
    name: 'LoopTitan (Critical Looped MoE Control)',
    title: 'LoopTitan: What Does Parameter Revisit Buy a Mixture-of-Experts?',
    paperId: 'arXiv:2611.34821v1',
    url: 'https://arxiv.org/abs/2611.34821v1',
    codeUrl: 'https://github.com/datamllab/LoopTitan',
    families: ['F04', 'F05'],
    route: 'B',
    summary: [
      'Decomposes matched-budget looped MoE gains with non-revisit controls (releasing 17 pretrained models): finds most gains come from network shape (more layers, fewer experts each) and residual-scale effective LR under AdamW that vanishes under Muon—where deeper standard LoopTitan-Base matches the strongest looped recipe without revisit.',
      '通过严格非循环对照组拆解等预算循环 MoE 收益（开源 17 个预训练模型）：指出大部分增益来自网络纵深形状（多层少专家）及 AdamW 下残差缩放带来的隐式学习率效应，在 Muon 优化器下不循环的深层 LoopTitan-Base 即可追平最强循环配方。'
    ],
    limit: [
      'Phase-1 matched-budget pretraining study; does not invalidate post-training regularization under multi-epoch data repetition (e.g., MiMiMo) or inference-time elastic depth.',
      '属于一期等预算预训练对照研究，不否定多轮重复数据后训练自正则化（如 MiMiMo）或推理期弹性深度的价值。'
    ]
  },
  {
    id: 'concertina-2611',
    date: '2026-11-13',
    kind: 'paper',
    name: 'Concertina (Folding LMs into Themselves)',
    title: 'Folding Language Models into Themselves',
    paperId: 'arXiv:2611.18113v1',
    url: 'https://arxiv.org/abs/2611.18113v1',
    codeUrl: 'https://github.com/myboker/concertina',
    families: ['F07', 'F03'],
    route: 'D',
    summary: [
      'Folds every group of N adjacent teacher layers into one shared block executed N times with per-token gated LoRA corrections initialized from the original layers: folding Qwen3-4B into a 2.27B student over 22B tokens retains ~90% commonsense/math and 84% average across eight benchmarks.',
      '将每组 N 个相邻教师层折叠为执行 N 次的共享块，并附加由原层初始化的逐 token 门控 LoRA 修正：将 Qwen3-4B 折成 2.27B 学生仅用 22B token 蒸馏即保留约 90% 常识/数学能力与八项基准 84% 均分。'
    ],
    limit: [
      'Compresses stored parameters (4B→2.27B) while keeping executed layer count unchanged, so decode FLOPs remain equal to the teacher.',
      '压缩了权重存储量（4B→2.27B）但执行层数不变，推理 FLOPs 与原教师模型持平。'
    ]
  },
  {
    id: 'loopduet-2611',
    date: '2026-11-04',
    kind: 'paper',
    name: 'LoopDuet (Phase-Dependent Serving)',
    title: 'Not All Loops Cost the Same: Phase-Dependent Depth for Serving Looped Transformers',
    paperId: 'arXiv:2611.07211v1',
    url: 'https://arxiv.org/abs/2611.07211v1',
    families: ['F08', 'F06'],
    route: 'E',
    summary: [
      'Training-free vLLM serving engine decoupling prefill and decode loop budgets with a queue-age adaptive prefill controller: on HotpotQA (A100-80GB), Huginn gains +19% throughput at matched accuracy or +6.04 EM at 97% throughput over uniform depth 8.',
      '免训练 vLLM 服务引擎，解耦预填充与解码循环预算并引入队列龄自适应预填充控制：在 A100 HotpotQA 上使 Huginn 在等精度下吞吐提升 19%，或以 97% 吞吐较均匀 8 轮多得 +6.04 EM。'
    ],
    limit: [
      'Evaluated on HotpotQA and OLMo arrival traces with Huginn; relies on checkpoints trained to tolerate variable depth across phases.',
      '评测限于 Huginn 与 HotpotQA/OLMo 请求流，前提是模型权重本身容忍预填充与解码采用不同深度。'
    ]
  },
  {
    id: 'matched-looped-moe-2611',
    date: '2026-11-25',
    kind: 'paper',
    name: 'Matched-Budget Looped MoE',
    title: 'Scaling Looped MoE Language Models under Matched Budgets: Information Flow and Parameter Allocation',
    paperId: 'arXiv:2611.34276v2',
    url: 'https://arxiv.org/abs/2611.34276v2',
    codeUrl: 'https://github.com/lxi01766/Scaling-Looped-MoE-Language-Models-under-Matched-Budgets-Information-Flow-and-Parameter-Allocation',
    families: ['F04', 'F05'],
    route: 'B',
    summary: [
      'Studies information flow and parameter allocation for looped MoE models under strict iso-parameter and iso-FLOP constraints, with open-source experimental code.',
      '在严格等参数与等 FLOPs 约束下系统分析循环 MoE 的信息流与参数分配原则，并公开实验代码。'
    ],
    limit: [
      'Iso-budget scaling trends depend on router load-balancing and expert granularity settings.',
      '等预算扩展趋势对路由负载均衡与专家粒度设定敏感。'
    ]
  },
  {
    id: 'rlt-2610',
    date: '2026-10-06',
    kind: 'repo',
    name: 'RLT (Recurrent Looped Transformer)',
    title: 'Recurrent Looped Transformer (RLT): Parallel Causal Encoder + Token-Recurrent Decoder',
    paperId: 'arXiv:2610.07591v2',
    url: 'https://arxiv.org/abs/2610.07591v2',
    codeUrl: 'https://github.com/yifanzhang-pro/recurrent-looped-tranformer',
    families: ['F03', 'F02'],
    route: 'B',
    summary: [
      'Splits layers into a parallel causal encoder and a token-recurrent decoder feeding the previous token’s final state via gated merge, reaching 97.3% at 256 swaps-S5 ops vs 0.85% for standard Transformer.',
      '将网络拆分为并行因果编码器与逐 token 状态反馈解码器，在固定单 token 开销下随序列长度自然增长计算路径；swaps-S5 256 步达 97.3%（标准 Transformer 0.85%）。'
    ],
    limit: [
      'Verified on 26–29M algorithmic benchmarks (parity, addition, S5); equal layer counts do not equalize parameters or FLOPs.',
      '在 26–29M 规模算法任务（奇偶校验、加法、S5）验证；等层数不等于等参数或等 FLOPs。'
    ]
  },
  {
    id: 'awesome-loop-community-2611',
    date: '2026-11-02',
    kind: 'repo',
    name: 'clutch-61/awesome-loop-transformers',
    title: 'Bilingual Annotated Catalog of Looped / Recurrent-Depth Transformers (Community Resource)',
    paperId: 'GitHub Catalog',
    url: 'https://github.com/clutch-61/awesome-loop-transformers',
    codeUrl: 'https://github.com/clutch-61/awesome-loop-transformers',
    families: ['F01'],
    route: 'A',
    summary: [
      'Community bilingual catalog merging earlier awesome-loop lists with structured annotations across latent reasoning, training, and efficiency.',
      '社区维护的中英双语标注论文清单，整合多个早期 awesome 列表并按隐式推理、训练与效率分栏。'
    ],
    limit: [
      'Secondary community index; verify individual benchmark claims directly against primary papers.',
      '属于二手社区索引，引用具体实验结论前须回溯核对一手论文。'
    ]
  }
];
