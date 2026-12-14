// Structured post-snapshot frontier feed (papers, surveys, model releases, and verified open-source repos)
// added after the pinned 2026-11-26 illustrated survey archive (376 papers).
// Maintained incrementally via .github/skills/atlas-maintain/SKILL.md and validated by scripts/check.mjs.

export const frontierCutoff = '2026-12-14';

export const frontierUpdates = [
  {
    id: 'safeloop-2612',
    date: '2026-12-11',
    kind: 'paper',
    name: 'Refusal Beyond Training Depth (SafeLoop)',
    title: 'Refusal Beyond Training Depth: Representation-Behavior Dissociation in Looped Language Models',
    paperId: 'arXiv:2612.18672v1',
    url: 'https://arxiv.org/abs/2612.18672v1',
    families: ['F10', 'F05'],
    route: 'A',
    summary: [
      'Shows that refusal representations remain linearly decodable while refusal behavior degrades beyond training depth due to direction rotation and degeneration; training-free SafeLoop recovers +29 pp effective refusal at 6× depth in Ouro-1.4B.',
      '揭示循环模型超出训练深度后拒绝表征与拒绝行为的解离现象；免训练激活干预 SafeLoop 在 Ouro-1.4B 的 6 倍训练深度上将有效拒绝率恢复 +29 个百分点。'
    ],
    limit: [
      'Smaller gains on converted models and can introduce over-refusal; bounded by underlying generation degeneration.',
      '在存量改造模型上收益较小，且可能伴随过度拒绝，受限于底座自身的生成退化。'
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
    families: ['F01', 'F03', 'F08'],
    route: 'A',
    summary: [
      '39-page independent survey organizing looped Transformers along architecture, training, and inference axes with a constraint-based evaluation framework across two deployment scenarios.',
      '39 页独立综述，从架构、训练、推理三条主轴统一梳理循环 Transformer，并提出面向具体约束的选型与评测框架。'
    ],
    limit: [
      'Independent external survey; its taxonomy and counts are kept separate from this Atlas’s 376-paper F01–F13 workbook.',
      '属于独立外部综述，其分类与论文计数不与本图谱 376 篇 F01–F13 主库混并。'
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
