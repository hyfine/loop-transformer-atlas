# 循环 Transformer 术语、缩略词与算法索引

读模型案例时，先查**结构、训练与推理**；读结果表时，先查**评测与计量**；只知道论文简称时，在本页搜索原拼写，或跳到**分族方法索引**。例如，`20B-A2B` 不是“运行两遍”，`Damp Gate` 不是“提前退出”，两种常见的 `ARC` 也不是同一个测试。

[循环与符号](#loops) · [网络与注意力](#networks) · [训练、数学与解释](#training) · [推理、硬件与量化](#serving) · [模型与应用](#models) · [评测与计量](#evaluation) · [文献与工程](#reference) · [论文简称与算法全名](#methods)

**范围与读法。** 以仓库版本 `4ce0f8b` 为检索底本：检查了综述与中英文手册、网页与微信版、图中文字（SVG 文本及位图/GIF 识别）、代码与清单，以及[工作簿](../survey/Loop_Transformer_Landscape.xlsx)的全部 23 张表，包括论文标题、简称、摘要摘录和链接审计。重复发布的同一术语不重复计数。收录读者会遇到的领域术语，包括只出现一次的名字；排除作者姓名、账号、哈希、局部代码变量、排版标签和无法从原图确认的识别噪声。未递归抓取外链网站的全部词汇。

**全称不等于论文标题。** 下文给出可核实的英文展开；对项目名或作者没有明确逐字展开的名字，保留原名，以论文题名定位，不按字母倒推。模型后缀、复数（如 `LMs`）、大小写和常见别名合并。中文释义针对本图谱的语境，不是对论文结论的独立复现。

<a id="loops"></a>

## 1. 什么在循环：结构、状态与记号

| 写法 / 术语 | 英文全称或原词 | 中文解释 |
|---|---|---|
| LT / Looped TF | Looped Transformer | 同一组 Transformer 权重沿网络深度再次执行。TF 在本文献简称中指 Transformer，不是 TensorFlow。 |
| UT / Sparse UT / SUT | Universal Transformer / Sparse Universal Transformer | UT 在深度步共享更新规则；稀疏版让一次更新只调用部分计算模块。 |
| RDT / VT / BUT | Recurrent-Depth Transformer / Vanilla Transformer / Block Universal Transformer | 分别指递归深度模型、通常各层独立的基线、以块为递归单元的 UT。 |
| Model-loop / Block-loop / Layer-loop | Model-level / Block-level / Layer-level recurrence | 分别重访整栈、中间连续层块、单个层。`ABAB` 是整块重复，`AABB` 是逐层重复；权重数和访问次数相同也不等价。 |
| Module-loop / Nested loop | Module-level recurrence / Nested recurrence | 只重用某个子模块，或让快内环嵌套在慢外环；不要把循环轮数与外层生成步数相乘后当参数量。 |
| Prelude / Core / Coda | Input prelude / Recurrent core / Output coda | 前段产生条件，共享核反复改写状态，尾段将最终状态变为预测。若三段分别有 P、K、C 层，执行深度是 P + R×K + C。 |
| R、r、t、h、e、θ | Loop budget / Loop index / Token position / Hidden state / Input encoding / Parameters | 本文常用 R 标总轮数、r 标当前轮、t 标词位；共享的是 θ，不是每轮产生的 h。输入表示 e 可反复注入。 |
| Weight tying / Untying | Parameter sharing / Parameter untying | 多次访问用同一组可训练参数，或允许每次访问用独立参数。不是对两套参数施加“相似”约束。 |
| Unrolling / Horizon | Recurrent unrolling / Unroll horizon | 把一次次调用画成有深度的计算图；图中出现多个方块不一定有多份参数。 |
| Input injection / Recall | Input reinjection / Input recall | 更新状态时重新读入最初的条件，使多轮更新不必只靠上轮状态记住输入。 |
| Hidden / Latent reasoning | Hidden state / Latent reasoning | 隐状态是网络内部的向量；潜在推理在这些向量上追加计算，不必产生可读的中间词。 |
| Readout / LM head / Logit | Prediction readout / Language modeling head / Logit | 读出头把状态映射为候选词的未归一化分数；中途能读出不代表必须在该处退出。 |
| Residual / Damp gate | Residual connection / Damped or gated residual update | 残差允许原状态直接通过；门控写回决定候选增量写多少。GLM-5.4 两遍均执行，门值不是停机概率。 |
| Routing / Halting / Early exit | Conditional routing / Adaptive halting / Early exit | 路由选择专家、位置或路径；停机决定是否再算；早退保留较浅层预测。这三项可以独立设计。 |
| ACT / Ponder cost | Adaptive Computation Time / Ponder cost | 对位置积累停机质量，用额外计算的代价约束平均深度。与固定请求预算不同。 |
| Elastic depth / Budget | Elastic inference depth / Compute budget | 同一检查点可选不同深度；用户选 R 与模型按 token 自行退出是两种策略。 |
| Checkpoint / Retrofit / Upcycling | Model checkpoint / Recurrence retrofitting / Model upcycling | 检查点是保存的权重；后两者从已有模型改造，不等同从头预训练。冻结、只调适配器、继续全量训练的成本不同。 |
| Weight-tied vs. depth-specific | Shared weights vs. depth-specific parameters | 共享核外仍可有逐轮独立的门、路由器、适配器或位置编码。“共享”不等于全网络无独立参数。 |
| Loop forcing / Intermediate supervision | Loop forcing / Intermediate supervision | 让中间轮也预测目标；MoLT 的各轮可以对准同一下一个词，和预测多个未来词的 MTP 不同。 |
| DAG / Two-hop / Composition | Directed Acyclic Graph / Two-hop retrieval / Function composition | 有向无环图的节点按依赖次序求值；两跳检索需用第一次取回的信息再查询；函数复合研究多步变换能否正确衔接。 |
| Path independence / Source-centered evolution | Path-independent equilibrium / Source-centered state evolution | 前者要求最终平衡结果不依赖求解路径；后者让更新持续参照输入源，而非只依赖上轮输出。 |
| Working set / Persistent memory | Attention working set / Persistent memory | 前者是本步真正需要读取的历史子集；后者是跨步保留的存储。保留了信息不等于读出器能找到它。 |
| Outer rollout / Inner refinement | Environment rollout / Within-step latent refinement | 世界模型可在同一动作、同一时间步内多次细化状态；完成后才推进环境时间。 |

<a id="networks"></a>

## 2. 网络、注意力与跨轮记忆

| 写法 / 术语 | 英文全称或原词 | 中文解释 |
|---|---|---|
| AI / ML / LM / LLM / LRM | Artificial Intelligence / Machine Learning / Language Model / Large Language Model / Large Reasoning Model | 从研究领域到模型类别：LM 对词序列建模；LLM 强调规模；LRM 强调推理能力，不特指循环架构。 |
| GPT / BERT / ALBERT | Generative Pre-trained Transformer / Bidirectional Encoder Representations from Transformers / A Lite BERT | GPT 以生成建模为主；BERT 是双向编码器；ALBERT 用跨层共享、嵌入分解等减少参数。 |
| RNN / LSTM / mLSTM | Recurrent Neural Network / Long Short-Term Memory / Matrix Long Short-Term Memory | 递归网络、门控细胞及矩阵记忆变体。沿序列递归与沿深度复用不是同一件事。 |
| NTM / SSM / Mamba | Neural Turing Machine / State Space Model / Mamba | 分别是带可寻址外存的神经模型、递推状态空间模型族、选择性状态空间架构名。Mamba-2 是版本名。 |
| MLP / FFN | Multilayer Perceptron / Feed-Forward Network | 块内逐位置的非线性变换；有些论文把 FFN 与注意力分开各计一层，对比深度时要统一口径。 |
| ReLU / GLU / SwiGLU | Rectified Linear Unit / Gated Linear Unit / Swish-Gated Linear Unit | ReLU 截断负值；GLU 用一支信号门控另一支；SwiGLU 在门控支使用 Swish 类激活。 |
| LN / LayerNorm / Pre-LN / Post-LN / RMSNorm | Layer Normalization / Pre- or Post-Layer Normalization / Root Mean Square Layer Normalization | LN 在特征维归一化；Pre/Post 区分其相对于残差分支的位置。RMSNorm 用均方根缩放，不作均值中心化。 |
| nGPT / L2 norm | Normalized Generative Pre-trained Transformer / Euclidean norm | nGPT 在归一化的表示空间中更新；Dory 每遍重新注入输入并归一化。L2 指向量的欧氏长度。 |
| Q / K / V / KV cache | Query / Key / Value / Key–Value cache | Q 与 K 匹配得分，再聚合 V。解码缓存保存历史 K、V；层权重共享不意味着各轮产生相同的 KV。 |
| Causal mask / Strict prefix | Causal attention mask / Strict prefix | 典型因果可见域是 j ≤ t；MoLT-KV 的上轮记忆只取 j < t，因而不等待上轮同位置的结果。 |
| Self-attention / Cross-attention | Self-attention / Cross-attention | 前者从同一序列来取 Q、K、V；后者让查询从另外一组表示读取 KV，如 U-MoLT 的解码器读编码器。 |
| Full / Sparse / Linear attention | Full attention / Sparse attention / Linear attention | 分别关注整个可见前缀、仅访问选定位置、用线性复杂度机制聚合历史。不要把“稀疏位置”当“稀疏专家”。 |
| SWA / G-SWA | Sliding-Window Attention / Gated Sliding-Window Attention | 看临近窗口而非全历史；PLT 用门控滑窗补充首轮共享 KV 中没有的新信息。 |
| GQA / MLA / DSA / KDA | Grouped-Query Attention / Multi-head Latent Attention / DeepSeek Sparse Attention / Kimi Delta Attention | 分别让多个查询头共用 KV 头、压缩 KV 潜表示、用索引选择稀疏位置、用门控增量规则更新记忆。 |
| RoPE / Top-k / Indexer | Rotary Position Embedding / Top-k selection / Attention indexer | 旋转编码引入位置信息；索引器挑得分较高的 k 个位置。复用索引不等于重新计算或复制所有 KV。 |
| Two-bank sparse MLA | Two-bank sparse multi-head latent attention | GLM-5.4 第二遍可同时读首遍的远处稀疏前缀与本遍的局部新 KV；两库并非两套块参数。 |
| HC / mHC | Hyper-Connections / Manifold-Constrained Hyper-Connections | 把一条残差流推广为多流，用可学习映射混合；mHC 对混合矩阵加约束。双流不是运行两遍。 |
| Sinkhorn iteration | Sinkhorn normalization | 交替归一化矩阵的行和列，使其接近双随机矩阵；是块内运算，不是额外的模型循环。 |
| MoE / Dense / Expert / Router | Mixture of Experts / Dense model / Expert / Expert router | 稠密层通常对每个 token 执行同一组参数；MoE 只激活路由器选出的部分专家。 |
| MoEUT / MoD / MoR | Mixture-of-Experts Universal Transformers / Mixture-of-Depths / Mixture-of-Recursions | 三种分配对象不同：选专家、选哪些位置执行某层、选哪些位置再次进入共享栈。 |
| MoLT / MoLA | Mixture-of-Loops Transformer / Mixture-of-Loops Attention | 前者是模型，后者是把 KV 用作跨深度、跨轮记忆的注意力机制。[作者论文](https://arxiv.org/abs/2611.34923) |
| MoLT-R / MoLT-KV / U-MoLT | MoLT with loop residual / MoLT with KV memory / U-shaped MoLT | R 版保留残差接力；KV 版从嵌入重启并读前缀；U 形版分开编码记忆与解码读出。 |
| MoL / MoL-Hybrid-2 | Mixture-of-Loops decoding / MoL-Hybrid-2 | MoLT 的推理策略名称；混合策略调度不同路径。文中小模型的延迟对照不能外推到全部规模。 |
| Depth attention / Loop residual | Attention over depth / Loop residual connection | 允许本层从先前深度或轮次的多个状态中选择信息，比只传最后一个残差多了可选路径。 |
| LLA / LRT / RLT | Looped Latent Attention / Latent Recurrent Transformer / Recurrent Looped Transformer; also Rectified Looped Transformer | LLA 压缩跨轮 KV；LRT 复用上一词位的高层状态。RLT 有[循环编解码架构](https://arxiv.org/abs/2610.07591)与[插值反馈](https://arxiv.org/abs/2611.16265)两种读法，应按题名区分。 |
| MoL（适配器） | Mixture of LoRAs | [另一篇论文](https://arxiv.org/abs/2512.12880)用轻量路由器挑选共享 FFN 内的低秩适配器；不是 MoLT 的 Mixture-of-Loops 解码。 |
| LMC / Dense+Mem / Looped-Attn | Loop-memory coupling / Dense backbone with shared memory / Looped attention | 实验对照记号：要区分引入记忆、引入共享权重、以及两者同时引入。 |
| PLT / CLP | Parallel Loop Transformer / Cross-Loop Parallelism | PLT 是架构，CLP 是将不同词位的不同轮次重叠执行的调度；改变依赖换取并行，不是同一词位的串行结果免费并行。[论文](https://arxiv.org/abs/2510.24824) |
| CED / Gated DeltaNet | Causal Encoder–Decoder / Gated Delta Network | CED 区分生成历史记忆的因果编码器与读出的解码器；Gated DeltaNet 是门控增量记忆网络的名字。 |

<a id="training"></a>

## 3. 训练、数学、稳定性与解释

| 写法 / 术语 | 英文全称或原词 | 中文解释 |
|---|---|---|
| ICL / OOD | In-Context Learning / Out-of-Distribution | ICL 在不更新权重的情况下从当前上下文样例学习；OOD 指测试输入偏离训练分布。 |
| CoT / CCoT / Coconut | Chain of Thought / Compressed Chain of Thought / Chain of Continuous Thought | 显式 CoT 生成文字步骤；压缩 CoT 缩短表示；Coconut（亦写 CoCoNuT）回送连续向量。隐空间的每一遍不必对应一句自然语言。 |
| Pre-training / SPT / SFT | Pre-training / Supervised Pre-Training / Supervised Fine-Tuning | 分别是预训练、有监督预训练、监督微调。Loopie 论文把其监督预训练阶段称为 [SPT](https://arxiv.org/abs/2607.16051)，不要自动改写为 SFT。 |
| RL / RLVR / GRPO | Reinforcement Learning / Reinforcement Learning with Verifiable Rewards / Group Relative Policy Optimization | 用奖励更新策略；RLVR 强调奖励可核验；GRPO 通过同组候选之间的相对表现构造优势信号。 |
| RPT / RLTT / ELGO | Reinforcement Pre-Training / Reward Latent Thought Trajectories / Extrapolated-Loop Group-relative Optimization | LoopRPT 在预训练阶段做强化学习；[RLTT](https://arxiv.org/abs/2602.10520)沿潜轨迹分配奖励；[ELGO](https://arxiv.org/abs/2611.31939)用从模型各轮外推的教师补充组相对目标。 |
| MTP / NTP | Multi-Token Prediction / Next-Token Prediction | 同时预测多个未来位置，对比通常的下一个 token 目标。多词预测可产生草稿，但不是每个预测都直接接受。 |
| On-policy / Distillation / EMA | On-policy learning / Knowledge distillation / Exponential Moving Average | 用当前策略生成的数据学习；蒸馏让学生逼近教师输出；EMA 教师是学生参数的指数移动平均。 |
| DPO / Step-DPO | Direct Preference Optimization / Step-level Direct Preference Optimization | 用偏好对直接优化策略；Step-DPO 把偏好比较下放到推理步骤。 |
| LoRA / Adapter | Low-Rank Adaptation / Adapter module | 用低秩增量或小模块适配已有权重；同一共享块也可叠加每轮不同的适配器。 |
| GD / SGD / Backprop / BPTT | Gradient Descent / Stochastic Gradient Descent / Backpropagation / Backpropagation Through Time | 沿梯度更新；反向传播穿过展开后的全部递归调用。尽管称 time，这里的展开轴也可以是深度。 |
| Truncated BPTT / Stop-gradient | Truncated backpropagation through time / Stop-gradient | 前向仍可算 R 遍，梯度只穿过指定窗口；省的是保留激活的内存，不是把早期前向一并省掉。 |
| Deep supervision / Curriculum | Deep supervision / Curriculum learning | 给中间深度额外训练信号；课程学习改变难度或循环预算的采样次序。 |
| Loop dropout / Shortcut modulation | Loop dropout / Shortcut modulation | 前者训练时随机省去部分递归更新；后者训练能用不同步数抵达相近状态的捷径。 |
| Loss / Cross-entropy / KL | Loss function / Cross-entropy / Kullback–Leibler divergence | 交叉熵衡量预测目标的代价；KL 衡量两个分布的差异，有方向性。可用于监督中间读出。 |
| Entropy regularization / CDF | Entropy regularization / Cumulative Distribution Function | 熵正则控制深度分配的集中程度；Ouro 的推理门可以在累计退出概率达到阈值时退出。 |
| ODE / PDE / Euler / RK | Ordinary Differential Equation / Partial Differential Equation / Euler method / Runge–Kutta methods | ODE 沿连续变量演化；PDE 涉及多个自变量。免训练循环有时把残差位移拆成较小积分步；这不同于反复做完整一步。 |
| Fixed point / Attractor / Contraction | Fixed point / Attractor / Contraction mapping | F(h)=h 是不动点；吸引子描述邻近轨迹的去向；收缩是距离缩小的条件。收敛本身不能证明答案正确。 |
| DEQ / FPR / FPRM / GFPR | Deep Equilibrium Model / Fixed-Point Reasoner / Fixed-Point Reasoning Model / Geometric Fixed-Point Reasoning | DEQ 直接求平衡状态并可隐式求导；后几种方法把推理设计为求不动点，GFPR 在概率单纯形上迭代。 |
| Halpern iteration / Warm start | Halpern iteration / Warm start | 前者在当前更新中混入锚点；后者用更好的初值减少到达稳定解所需的步数。 |
| Jacobian / Spectral radius | Jacobian matrix / Spectral radius | 导数矩阵描述扰动经过一次更新后如何变化；谱半径是特征值绝对值的最大值，用于分析局部稳定性。 |
| STARS / Loop-μP | STAbility-driven Recurrent Scaling / Maximal Update Parametrization for looped networks | [STARS](https://arxiv.org/abs/2605.26733)约束递归稳定性；μP（亦写 muP）关注改变规模时的参数和更新尺度，Loop-μP 面向重复残差块。 |
| DeepNorm / River-V-Valley | DeepNorm / River-V-Valley loss landscape | 前者通过初始化与残差缩放稳定深网；后者是描写损失地形的模型，不是优化器名字。 |
| Settling / Marginal / Drifting | Settling / Marginal / Drifting regimes | 分别描述有限步内状态趋稳、处于临界、持续漂移；是观察到的动力学行为，不是三种模型。 |
| SVD / Low rank / Mutual information | Singular Value Decomposition / Low-rank approximation / Mutual information | 用奇异值与方向识别低维结构；互信息度量变量相关性。二者分别出现在 KV 压缩与专家复用的工作中。 |
| Logit lens / Jacobian lens | Logit lens / Jacobian lens | 前者用输出头观察中间状态偏向哪个词；后者看局部扰动如何传播。能读出线索不证明它是预测的原因。 |
| Ablation / Oracle / Baseline | Ablation study / Oracle reference / Baseline | 消融只替换待检验因素；oracle 用部署时未必可得的信息作参考；基线规定与谁比较。 |
| Length / Depth generalization | Length generalization / Depth extrapolation | 一个问“输入变长还会不会”，另一个问“比训练时多跑几轮还稳不稳”。 |
| Scaling law / Iso-depth / φ | Scaling law / Iso-depth comparison / Recurrence-equivalence exponent | 在指定预算、规模范围和模型族中拟合计算与损失关系。φ 是拟合指数，不是“每多一轮增加固定参数量”的普适常数。 |
| GD in ICL / Power method / BFS | Multi-step gradient descent in context / Power iteration / Breadth-first search | 循环网络可被构造或训练来实现迭代优化、主特征向量近似、图的逐层扩展；表示得出与训练学得会应分开。 |
| Test-time compute / TTT | Test-time computation / Test-time training | 测试时多做计算可仅增加前向步数；TTT 则在测试阶段还执行训练更新。 |
| Adam / AdamW / WSD | Adaptive Moment Estimation / Adam with decoupled weight decay / Warmup–Stable–Decay | 分别是自适应矩优化器、将权重衰减与梯度更新解耦的变体、预热—恒定—衰减学习率日程。 |
| RLHF / GSPO | Reinforcement Learning from Human Feedback / Group Sequence Policy Optimization | 用人类反馈提供偏好信号；GSPO 以序列为单位做组内策略优化，不是 GRPO 的拼写变体。 |
| Grokking / Lipschitz bound / Implicit differentiation | Grokking / Lipschitz continuity bound / Implicit differentiation | 训练误差先下降、泛化滞后出现；限制输入扰动被放大的程度；通过解满足的方程而非逐步展开求梯度。 |
| STaR / Quiet-STaR / BPE | Self-Taught Reasoner / Quiet-STaR / Byte Pair Encoding | STaR 类方法学习生成有用中间推理；Quiet-STaR 研究输出前的内部思考；BPE 是频繁合并相邻单元的分词方法，并非思考算法。 |
| Flow matching / Diffusion / Denoising | Flow matching / Diffusion model / Denoising | 流匹配学习把起始分布运到目标分布的速度场；扩散模型学习逆转扰动，逐步去噪。二者可使用循环骨干，但生成时间不等同于网络深度。 |
| Invariant measure / Stochastic stopping | Invariant measure / Stochastic stopping | 不变分布经更新保持不变，但单个状态不必停住；随机停机学习结束迭代的分布，而非固定所有样例的深度。 |
| Depth batching / Chunked prefill / Depth-asynchronous | Continuous depth batching / Chunked prefill / Depth-asynchronous speculation | 分别是将处于不同深度的工作动态成批、把长提示分块处理、在不同深度间错开草拟与验证。 |
| Calibration blindness / Feedback exposure | Calibration blindness / Feedback exposure | 单遍校准可能看不见误差在循环回馈后怎样放大；评测低位宽循环模型时应测整条展开轨迹。 |
| Monitorability / Minimal pair / Probe | Chain-of-thought monitorability / Minimal pair / Representation probe | 分别考察外部能否从思维链观察推理、用仅在关键信息上不同的输入做对照、从中间状态解码指定信息。 |

<a id="serving"></a>

## 4. 推理系统、数值格式与部署

| 写法 / 术语 | 英文全称或原词 | 中文解释 |
|---|---|---|
| AR / NAR / Prefill / Decode | Autoregressive / Non-autoregressive / Prompt prefill / Token decoding | 自回归按已生成前缀预测下一个词；预填充处理已有提示；解码逐步生成。非自回归不要求逐词串行生成。 |
| Speculative decoding / Self-speculation | Speculative decoding / Self-speculative decoding | 用廉价路径草拟多个词，再由目标路径验证；自投机可用同模型较浅的轮次作草稿。是否无损取决于验证规则。 |
| WFD / Wavefront | Wavefront Decoding | 沿“轮次 × 词位”的依赖波前安排草拟与验证；不是模型架构 PLT 的另一个名字。 |
| Cross-loop KV sharing / Last-loop KV / KV replay | Cross-loop key–value sharing / Last-loop key–value cache / Key–value replay | 分别指多轮共享历史、仅持久保存最后一遍的历史、需要时重放历史；省容量与省访存不是同一指标。 |
| Batching / Pipeline / Critical path | Request batching / Pipeline parallelism / Critical path | 同时处理请求、重叠不同阶段、决定端到端耗时的最长依赖链。平均活跃深度下降不保证整个批次更快。 |
| Quantization / PTQ / Calibration | Quantization / Post-Training Quantization / Calibration | 将数值映射到有限码字；PTQ 在训练后完成，校准用代表性样本估计尺度或误差。 |
| AWQ / GGUF | Activation-aware Weight Quantization / [GGUF file format](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md) | AWQ 是感知激活分布的权重量化方法；GGUF 是 GGML 生态存放模型与元数据的二进制格式，扩展名本身不指定位宽。 |
| BF16 / FP32 / FP8 / INT4 | Brain Floating Point 16 (bfloat16) / 32- or 8-bit floating point / 4-bit integer | 训练或存储的数值表示；浮点字长相同也可能有不同指数和尾数布局。 |
| MXFP8 / NVFP4 | Microscaling 8-bit floating point / NVIDIA 4-bit floating point | 都采用局部组尺度的低精度表示，格式不同。Dory 报告的预训练精度与可下载权重精度要分开看。 |
| W4A4 / 4-bit weights + 8-bit KV | 4-bit weights and 4-bit activations / 4-bit weights and 8-bit key–value cache | W、A 各指权重与激活；KV 位宽单独报告。三者不是同一对象。 |
| VQ / Codebook / Residual quantization | Vector Quantization / Quantization codebook / Residual quantization | 以码本索引代表向量；还可以量化前一级未解释的残差。亚 1-bit 的平均位数不等于实际显存自动按同一比例缩减。 |
| SRFT / Lloyd–Max | Subsampled Randomized Fourier Transform / Lloyd–Max quantization | [Inkling KV 研究](https://arxiv.org/abs/2611.29092)用随机傅里叶变换整形分布，再选量化重构值；“2-bit”与含尺度等开销的有效位数不同。 |
| KIVI / KIVI-4 | KIVI: A Tuning-Free Asymmetric 2bit Quantization for KV Cache | KV 非对称量化方法名；文中的 KIVI-4 是比较所用的 4-bit 配置，并非原论文题名里的 2-bit 配置。 |
| FlashAttention / IO-aware | FlashAttention / Input–output-aware attention | 在关注片上与显存之间数据搬运的前提下实现注意力；是计算实现而非新的上下文可见域。 |
| GPU / TPU / DRAM / HBM | Graphics Processing Unit / Tensor Processing Unit / Dynamic Random-Access Memory / High-Bandwidth Memory | 处理器与存储器。长上下文瓶颈可能是容量或带宽，不能只比较峰值算力。 |
| GB200 / MI250X / M6 | NVIDIA GB200 Grace Blackwell Superchip / AMD Instinct MI250X / Apple M6 | 硬件型号。比较延迟或并发数时必须保留设备、设备数和输入长度。 |
| vLLM / SGLang / MPS / ROCm | vLLM / SGLang (Structured Generation Language) / Metal Performance Shaders / ROCm (Radeon Open Compute) | 前两者提供模型服务与调度；后两者是 Apple、AMD 的计算软件栈。引擎支持依版本和具体执行路径而定。 |
| Megatron / PyTorch / oMLX | Megatron / PyTorch / oMLX | 训练框架、张量与自动微分库、面向 Apple Silicon 的推理项目名；不要把代码分支名当作模型名。 |
| TTFT / Throughput / Goodput | Time to First Token / Throughput / Goodput | 从请求到首词的时间、单位时间总产出、满足给定有效性或服务目标的产出；三者不能互换。 |
| p90 / tok/s / ms | 90th percentile / Tokens per second / Millisecond | p90 是 90% 观测不超过的分位点；词元速率不是整次请求延迟，ms 是千分之一秒。 |
| FLOP / FLOPs / FLOP/s | Floating-point operation / Floating-point operations / Floating-point operations per second | 本图谱的 FLOPs 通常是运算量；FLOP/s 才是速率。等 FLOPs、等实测步时和等延迟是三种不同控制条件。 |
| K / M / B / T；A2B | Thousand / Million / Billion / Trillion; activated parameters | 参数量、上下文或 token 数看紧随的单位。`20B-A2B` 指总量约 200 亿、每 token 激活约 20 亿，不是两个专家也不是两次循环。 |
| GB / GiB / pp / BPB | Gigabyte / Gibibyte / Percentage point / Bits per byte | GB 为 10⁹ 字节，GiB 为 2³⁰；pp 是百分点而非相对百分比；BPB 按原文本字节而非 token 归一化编码代价。 |

<a id="models"></a>

## 5. 模型、模态与应用

| 写法 / 术语 | 英文全称或原名 | 中文解释 |
|---|---|---|
| Huginn-0125 / Ouro / LoopLM | Huginn-0125 / Ouro / Looped Language Model | Huginn 重访中间块；Ouro 是采用 LoopLM 的模型系列（含 Thinking 版），有逐轮读出与退出门。两者并非同一循环粒度。 |
| GLM / GLM-5.4 | General Language Model / GLM-5.4 | GLM 系列的模型名；5.4 案例把预训练基座的 28 个中间层执行两遍。 |
| SenseNova-Loop / Dory1.0-4B | SenseNova-Loop-9B / Dory1.0-4B | 前者重访中间 24 层，32 个独立层执行 56 次；后者是在归一化架构上训练、可选不同深度的 4B 模型。 |
| LoopCoder / Loopie / LoopTitan | LoopCoder-v2 / Loopie / LoopTitan | 分别以并行循环代码模型、逐层重访的 MoE、研究参数重访的 MoE 为例。`Preview` 指发布版本，不是方法后缀。 |
| Koi / ELR / Metis / Mimir | Koi-4B / Elastic Latent Recurrence / Metis-1.6 (Praxis, Logos) / Mimir (HRM-Text) | Koi 用一个检查点运行多种深度；Metis 结合整栈循环、混合模块与专家；Mimir 将快慢递归架构用于文本。 |
| Nanbeige / Inkling / ARLoop | Nanbeige4.2-3B / Inkling-2-Mini / ARLoop (Attention Residuals) | 分别是面向智能体的紧凑模型、用于长上下文 KV 研究的循环 MoE、在深度方向读取残差的开放模型。这里 ARLoop 的 AR 不是自回归的简写。 |
| OLMo / OLMoE / Qwen / Gemma | Open Language Model / OLMoE / Qwen / Gemma | 基线模型系列。OLMoE 是稀疏专家模型；Qwen、Gemma 是专名，大小与后缀标明具体对照模型。 |
| DeepSeek / Llama / PaLM / GLaM | DeepSeek / Llama (Large Language Model Meta AI) / Pathways Language Model / Generalist Language Model | 文献中的模型或基线；不能因为某研究用了其检查点，就推断官方发布模型原生有循环。 |
| HRM / TRM / URM | Hierarchical Reasoning Model / Tiny Recursive Model / Universal Reasoning Model | HRM 用高低频两个递归模块；TRM 以小共享网络细化潜态与答案；URM 是另一种共享跃迁架构。[同任务对照](https://arxiv.org/abs/2610.26666) |
| RRM / SE-RRM / G-RRM | Recurrent Reasoning Model / Symbol-equivariant RRM / [Guiding with Recurrent Reasoning Models](https://arxiv.org/abs/2607.02491) | 泛称递归推理器；SE 表示换符号仍保持等变；G-RRM 用推理器引导符号求解，不是 HRM 的三种规模。 |
| ViT / RD-ViT / bViT / reViT | Vision Transformer / Recurrent-Depth Vision Transformer / Single-block recurrent ViT / reViT | 将视觉输入作为 token；后三种分别涉及按深度重访、重用单块、用深度相关专家组合产生不同变换。 |
| VLM / LMM / MLLM / VLA | Vision–Language Model / Large Multimodal Model / Multimodal Large Language Model / Vision–Language–Action model | VLM 建模图文，LMM/MLLM 强调多模态规模，VLA 输出控制动作；有视觉输入不代表在做动作预测。 |
| DiT / VAE / DLM / MDLM / R-MDM / UDLM | Diffusion Transformer / Variational Autoencoder / Diffusion Language Model / Masked Diffusion Language Model / Recursive Masked Diffusion Model / Uniform Diffusion Language Model | 扩散逐步去噪，VAE 用潜变量表征数据；掩码或均匀扰动是不同的噪声过程。去噪步与每步内部的循环深度要区分。 |
| CLIP / UME | Contrastive Language–Image Pre-training / Universal Multimodal Embedding | 跨模态对比学习让图文进入可比较的表示空间；统一多模态嵌入以检索等任务评价。 |
| RNGTr / GNN | Recursive Non-autoregressive Graph-to-Graph Transformer / Graph Neural Network | [RNGTr](https://arxiv.org/abs/2003.13118)将当前预测的图再送入解析器；GNN 沿边交换节点信息。 |
| ASR / TTS / SSL / MT | Automatic Speech Recognition / Text-to-Speech / Self-Supervised Learning / Machine Translation | 语音转文字、文字转语音、自监督学习、机器翻译。语音论文的 SSL 不是传输安全协议。 |
| MRI / ECG / RNA / pLM | Magnetic Resonance Imaging / Electrocardiogram / Ribonucleic Acid / Protein Language Model | 用于说明循环计算所处理的对象：医学成像重建、心电信号、核糖核酸序列、蛋白质序列表征。 |
| TSFM / UHD / RGB / 4D | Time-Series Foundation Model / Ultra-High Definition / Red, Green, Blue / Four-dimensional | 时间序列基础模型、超高清视频、三色图像通道，以及带时间维的三维场景。 |
| NTMs / TabPFN / PromptMR+ | Neural Turing Machines / Tabular Prior-Data Fitted Network / PromptMR+ | 分别是可微外存模型、上下文表格学习的基线、MRI 重建所用的既有模型名。 |
| WeLM-HD / HD4 / Hidden decoding | WeLM Hidden Decoding / Hidden decoding at depth four | WeLM-HD4-617B 是具体配置；该工作沿序列增加不向用户输出的潜在计算，不是所有模型都把同一层栈运行四次。 |
| Instruct / Thinking / Preview | Instruction-tuned / Thinking variant / Preview release | 分别表示指令微调、推理变体、预览发布。`Moonlight-16B-A3B-Instruct` 中名称、总参数、激活参数及训练变体是不同字段。 |
| DeepSeek-R1 / DeepSeekMath / Nemotron / CodeGen | DeepSeek-R1 / DeepSeekMath / NVIDIA Nemotron / CodeGen | 引文里的推理模型、数学专项模型、NVIDIA 模型系列、代码生成模型；不要把这些专名或 `GPT-2/3/6` 等版本号倒推成新算法。 |

<a id="evaluation"></a>

## 6. 评测、任务与比较口径

| 写法 / 术语 | 英文全称或原名 | 中文解释 |
|---|---|---|
| ARC-E / ARC-Easy / ARC-Challenge | AI2 Reasoning Challenge (Easy / Challenge) | 自然语言科学选择题。Huginn 的 ARC-E 深度曲线用的是这个 ARC，不是图形谜题。 |
| ARC-AGI / ARC-AGI-1 / ARC-AGI-2 | Abstraction and Reasoning Corpus for Artificial General Intelligence | 从少量示例推断彩色网格变换规则；1、2 指基准版本，不是简单/困难两个划分。HRM/TRM 案例中的简写 ARC 通常指这条线。 |
| MMLU / MMLU-Pro | Massive Multitask Language Understanding / MMLU-Pro | 多学科知识与推理测验；Pro 是单独的增强版。不同版本的分数不能直接拼成扩展曲线。 |
| GPQA / GPQA-Diamond | Graduate-Level Google-Proof Q&A Benchmark / GPQA Diamond | 研究生难度的科学问答；Diamond 指筛选的子集。无工具得分与可调用工具的设置不同。 |
| GSM8K / MATH / MathQA | Grade School Math 8K / MATH (Measuring Mathematical Problem Solving) / MathQA | 分别测试小学文字算术、竞赛式数学和带运算结构的数学问答；任务难度及评分方式不同。 |
| QA / CSQA / OpenBookQA / bAbI | Question Answering / CommonsenseQA / OpenBookQA / bAbI tasks | 问答总称、常识选择题、开放书本科学问答、受控合成推理任务族。 |
| SWE-bench Verified / Multi-SWE | Software Engineering Benchmark (Verified) / Multi-SWE-bench | 在真实软件仓库解决问题并用测试验证；Verified 是经筛选的集合，多语言版本不是同一批实例。 |
| LiveCodeBench / BigCodeBench / SciCode | LiveCodeBench / BigCodeBench / SciCode | 分别用于持续更新的编程题、较复杂的函数与库调用、科学计算编程。数字或 V6 等是版本。 |
| AAII / AA-Omniscience | Artificial Analysis Intelligence Index / Artificial Analysis Omniscience | 前者汇总多项测评，后者单独检验知识可靠性；比较综合指标要对齐指数版本。 |
| AIDABench / AutomationBench / Terminal-Bench | [AI Data Analytics Benchmark](https://arxiv.org/abs/2603.15636) / AutomationBench / Terminal-Bench | 分别测试数据分析（含问答、可视化等）、自动化执行、终端环境任务。分数与单题生成质量不是一回事。 |
| Sudoku-Extreme / Maze-Hard / Maze-Unique | Sudoku-Extreme / Maze-Hard / Maze-Unique | 数独和迷宫任务的具体合集或设置；用于观察递归步数、搜索与结构泛化。 |
| FID / FVD | Fréchet Inception Distance / Fréchet Video Distance | 比较生成与真实样本特征分布的距离，分别用于图像与视频；在相同评测设置下一般越小越好。 |
| ImageNet-256 / UCF-101 | ImageNet at 256-pixel resolution / University of Central Florida 101 Action Recognition Dataset | 前者含分辨率条件；后者是 101 类动作的视频数据集。“256”和“101”不是同一种量。 |
| CLRS-Text / HellaSwag / WinoGrande | CLRS-Text Algorithmic Reasoning Language Benchmark / HellaSwag / WinoGrande | 语言形式的经典算法任务、常识续写选择题、指代消解类常识题。CLRS 取自 Cormen、Leiserson、Rivest、Stein。 |
| LIBERO / Crafter / VARC | LIBERO robot learning benchmark / Crafter / VARC | 机器人终身学习评测、交互式环境、面向 ARC 的视觉基线；不是三种早退算法。 |
| SOTA / Iso-parameter / Step-time matched | State of the art / Equal parameter count / Matched measured training step time | 第一项是相对当时基准的表述；后两项是约束条件。相同参数量、每步耗时、总训练算力、同检查点扫深度并不等价。 |
| Pass / Visit / Token efficiency | Recurrent pass / Block visit / Token efficiency | 一遍是计算事件而不是更多训练数据；“达到同一验证损失所需 token 更少”不同于推理时每秒输出更多 token。 |
| Token / Embedding / Context window | Token / Token embedding / Context window | 分词器的单位、该单位在模型中的向量、一次可处理的上下文长度；词元数不等于汉字数。 |
| Epoch / Batch / Checkpoint sweep | Training epoch / Minibatch / Same-checkpoint depth sweep | 遍历一轮数据、一次成组训练样本、固定权重只改变推理深度。分别训练多个 R 不是同检查点实验。 |
| HLE / GDP.pdf / WorkBuddy | Humanity’s Last Exam / GDP.pdf / WorkBuddy | 高难度综合考试、基于专业 PDF 的多模态问答、办公智能体任务名。不要用文件名中的 GDP 指宏观经济指标。 |
| BookSum / HelpSteer2 / OpenMathInstruct-2 | BookSum / HelpSteer2 / OpenMathInstruct-2 | 分别是长篇叙事摘要、训练奖励模型的人类评价、数学指令数据；并非三个循环模型。 |
| TxT360 / SlimPajama / RedPajama / BabyLM | Trillion Extracted Text / SlimPajama / RedPajama / BabyLM | 前三项是预训练语料或语料项目；BabyLM 研究在有限语言数据预算下训练。 |
| LEAN / miniCTX / LongWriter | Lean theorem prover / miniCTX / LongWriter | Lean 是交互式定理证明器；miniCTX 评价长上下文定理证明；LongWriter 研究长文生成。 |
| RNAGym / Evo 2 | RNAGym / Evo 2 | RNA 序列模型的评测资源，以及用作对照的生物序列基础模型；一个是基准，一个是模型。 |
| AA-LCR / TACO / AMPS | Artificial Analysis Long Context Reasoning / [Topics in Algorithmic COde generation](https://arxiv.org/abs/2312.14852) / Auxiliary Mathematics Problems and Solutions | 审计表里作为数据集链接出现：分别测长上下文推理、算法编程，以及提供辅助数学预训练题。 |

<a id="reference"></a>

## 7. 论文出版、资料格式与工程缩写

| 写法 / 术语 | 英文全称或名称 | 中文解释 |
|---|---|---|
| ACL / TACL / EMNLP | Association for Computational Linguistics / Transactions of the Association for Computational Linguistics / Conference on Empirical Methods in Natural Language Processing | 分别是学会（也用于其年会）、期刊和会议；不要把 arXiv 首发年当成会议年。 |
| ICLR / ICML / NeurIPS | International Conference on Learning Representations / International Conference on Machine Learning / Conference on Neural Information Processing Systems | 学习表示、机器学习与神经信息处理系统会议。 |
| AAAI / AISTATS / COLM / WACV | Association for the Advancement of Artificial Intelligence / International Conference on Artificial Intelligence and Statistics / Conference on Language Modeling / Winter Conference on Applications of Computer Vision | 学会及相关人工智能、统计、语言建模、视觉会议标签。 |
| PMLR / IEEE / RecSys | Proceedings of Machine Learning Research / Institute of Electrical and Electronics Engineers / ACM Conference on Recommender Systems | 论文集系列、专业学会与推荐系统会议；PMLR 不是另一项实验。 |
| BNAIC / BeNeLearn / CASCON | Benelux Conference on Artificial Intelligence / Belgian-Dutch Conference on Machine Learning / Conference of the Centre for Advanced Studies on Collaborative Research | 工作簿出版字段中的地区性人工智能、机器学习及协作研究会议名。 |
| ELLIS / UMD / LLNL / HUST / UvA | European Laboratory for Learning and Intelligent Systems / University of Maryland / Lawrence Livermore National Laboratory / Huazhong University of Science and Technology / University of Amsterdam | 作者或研究机构的署名；不能把机构名当成模型名。 |
| AI2 / HF / arXiv / OpenReview / OpenAlex | Allen Institute for AI / Hugging Face / arXiv / OpenReview / OpenAlex | 分别是研究机构、模型与数据托管平台、预印本库、评审平台、书目与引用索引。平台托管不等于同行评审。 |
| API / PR / CLI / ID / DOI | Application Programming Interface / Pull Request / Command-Line Interface / Identifier / Digital Object Identifier | 接口、合并请求、命令行、标识符、数字对象标识符。推理框架里“有 PR”不等于已进入稳定版。 |
| URL / URI / HTTP / HTTPS / TLS | Uniform Resource Locator / Uniform Resource Identifier / Hypertext Transfer Protocol / HTTP Secure / Transport Layer Security | 标识和访问链接用的术语；审计中的 HTTP 成功只表示收到响应，不表示内容或授权已核实。 |
| Markdown / HTML / CSS / JS / DOM | Markdown / HyperText Markup Language / Cascading Style Sheets / JavaScript / Document Object Model | 原稿标记、网页结构、样式、脚本与浏览器的文档树；不同阅读版共用研究材料，不是不同研究记录。 |
| CSV / JSON / JSONL / XML / OOXML | Comma-Separated Values / JavaScript Object Notation / JSON Lines / Extensible Markup Language / Office Open XML | 表格文本、结构化数据、逐行 JSON、标记语言与 Office 文档格式；XLSX、PPTX 是相应的工作簿和演示文件。 |
| SVG / PNG / JPEG / GIF / PDF | Scalable Vector Graphics / Portable Network Graphics / Joint Photographic Experts Group / Graphics Interchange Format / Portable Document Format | 分别是矢量图、无损位图、常用有损图像、可带动画的图像、固定版式文档。 |
| OCR / QR / UTF-8 / SHA-256 | Optical Character Recognition / Quick Response code / Unicode Transformation Format (8-bit) / Secure Hash Algorithm 256-bit | 从图取字、二维码、文本编码、文件指纹。哈希相同校核文件字节，不验证论文本身的结论。 |
| CC BY / CC BY-SA / MIT | Creative Commons Attribution / Creative Commons Attribution-ShareAlike / MIT License | 署名、署名与相同方式共享、宽松软件许可；图、代码和权重不必采用同一种许可。 |
| F01–F13 / A–F / TL;DR | Survey families / Atlas reading lenses / Too long; didn't read | F01–F13 是工作簿的论文主族，A–F 是交互读图视角，TL;DR 是提要。前两组记录有重叠，不能相加。 |
| NLP / AGI / AI4Science / PC | Natural Language Processing / Artificial General Intelligence / AI for Science / Personal Computer | 自然语言处理、通用人工智能、人工智能用于科学研究、个人计算机。这些是领域或设备，不是架构。 |
| CJK / TeX / LaTeX / TOC | Chinese, Japanese and Korean / TeX / LaTeX / Table of Contents | 中日韩文字及字体、数学排版系统与宏包、目录；在图解生成和富文本排版中出现。 |
| CFF / README / Apache-2.0 | Citation File Format / Read Me / Apache License, Version 2.0 | 结构化引用元数据、仓库入口说明、软件许可。公开能读不等于代码、图片与模型权重都按同一许可分发。 |
| HPC / PKU / NUS / BAAI | High-Performance Computing / Peking University / National University of Singapore / Beijing Academy of Artificial Intelligence | 代码库与数据发布者名称中的领域或机构标识；路径中的作者或组织名不代表算法展开。 |
| xLLM / NeMo / IFM | xLLM inference engine / NVIDIA NeMo / IFM | 引文中的推理引擎、训练与评测工具集、项目发布者标识；不要把软件实现名误当作论文方法名。 |

### 阅读论文时容易误展开的简称

| 简称 | 作者给出的英文名 / 英文定位 | 中文解释 |
|---|---|---|
| SMELT | [Sparse MoE Transformer, middle layers Loop Twice](https://arxiv.org/abs/2609.01343) | 共享中间层两次，以每 token 算力、非嵌入参数与 KV 容量均匹配的基线比较；英文论文标题是 *Scaling Laws for Compute-Matched MoE Looped Transformers*。 |
| LOTUS | [Looped Transformers with parallel supervision on latents](https://arxiv.org/abs/2606.31779) | 多个潜位置并行接受来自显式思维链的监督，不是所有轮次只监督最终答案。 |
| RELOAD | [Retrofitted Loops for Adaptive Decisions](https://arxiv.org/abs/2611.07736) | 把阻尼循环装入已有模型的中段，用于有类型的决策读出。 |
| SLPO / LoOPSD | [Surrogate Latent Policy Optimization](https://arxiv.org/abs/2607.19691) / [On-Policy Self-Distillation with Looped Teachers](https://arxiv.org/abs/2610.18162) | 前者为潜在跃迁构造替代策略以接收结果奖励；后者让循环教师在当前策略轨迹上给出蒸馏目标。 |
| PoLar / T²MLR / T2MLR | [Program-of-Layers](https://arxiv.org/abs/2606.06574) / [Transformer with Temporal Middle-Layer Recurrence](https://arxiv.org/abs/2607.15178) | 前者逐输入决定跳层或重复层；后者沿时间传递中层状态。 |
| SCORE / CDS | [Skip-Connection ODE Recurrent Embedding](https://arxiv.org/abs/2603.10544) / [Chain Dimension Scaling](https://arxiv.org/abs/2610.16415) | 分别通过收缩递归替代堆层、沿“链”的维度扩展工业排序模型。 |
| TaH / BoD / GAR | Think-at-Hard / Best-of-Depth / [Gated Answer Resampling](https://arxiv.org/abs/2610.16427) | 三者对额外预算的用法不同：挑难位置、探索多个深度候选、按门控重采样答案。 |
| LOOM / LooM | [Looping Beyond Twice](https://arxiv.org/abs/2610.01153)（LOOM，论文题名开头）/ [Loop-Invariant Memory](https://arxiv.org/abs/2611.06835) | 大写的 LOOM 研究多轮 MoE；混合大小写的 LooM 让因果编解码器使用不随轮数增长的记忆。 |
| FLUENT / RIPE | [Practice Makes Fluent](https://arxiv.org/abs/2611.33722)（FLUENT，题名定位）/ [Recent-window Intact, deepest Plane Elsewhere](https://arxiv.org/html/2610.34436v1) | FLUENT 蒸馏末轮预测并训练早退门；RIPE 在近期词位存各轮 KV、远处只存最深轮。后者有负结果，不代表通用加速。 |
| InfiLoop / Sparrow / TracIn | InfiLoop / Sparrow optimizer / TracIn (Tracing Influence) | 分别是循环原生注意力残差研究的实现名、不动点视角提出的优化器、按训练步骤估计样例影响的归因方法。 |
| CART / CHERRY / LASER | [Context-Anchored Recurrent Transformer](https://arxiv.org/abs/2606.01495) / [Compressed Hierarchical Experts with Recurrent Representational Yield](https://arxiv.org/abs/2606.31796) / [Low-Rank Activation SVD for Efficient Recursion](https://arxiv.org/abs/2604.17224) | 引文中的三种方案：以原上下文锚定递归、压缩层次专家、用低秩激活分解降低递归开销。此处 CART 非决策树算法。 |
| CAMELoT / LoopUS / LayerSkip | [CAMELoT](https://arxiv.org/abs/2402.13449) / [LoopUS](https://arxiv.org/abs/2605.11011) / [LayerSkip](https://arxiv.org/abs/2404.16710) | 分别使用免训练的关联记忆、将已有模型改成潜在循环细化器、训练早退并自投机解码。 |
| AlgoFormer / Parcae / CosmicFish-HRM | [AlgoFormer](https://arxiv.org/abs/2402.13572) / [Parcae](https://arxiv.org/abs/2604.12946) / [CosmicFish-HRM](https://arxiv.org/abs/2605.28919) | 分别研究算法式 Transformer 结构、稳定循环语言模型的扩展律、紧凑语言模型的分层自适应推理。 |
| RoFormer / Switch Transformer / Ring Attention | RoFormer / Switch Transformer / Ring Attention with Blockwise Transformers | 分别是旋转位置编码模型、路由到稀疏专家的模型、跨设备环传块以计算长上下文注意力的方法。Switch Transformer 不同于后面的 SWITCH 潜推理框架。 |
| Pythia / MobileLLM / StarCoder / MathCoder2 | Pythia / MobileLLM / StarCoder / MathCoder2 | 研究训练与规模的模型套件、端侧小语言模型、代码语言模型、以数学代码训练的推理模型；均为项目名。 |
| Magpie / OctoPack / MAP-Neo | Magpie / OctoPack / MAP-Neo | 分别是合成对齐数据的方法、代码指令训练资源、开放双语语言模型系列。 |
| TiGa-RCE / WISE_code / LoopRec | TiGa-RCE / WISE_code / LoopRec | 分别是引用的博客署名与链接审计中的代码仓库名；不能只凭大写字母认作某种算法的正式全称。 |

<a id="methods"></a>

## 8. 按研究族检索论文简称、模型和算法

此处的**论文英文题名**用来定位出处，**不等于**对每个短名作字母展开。索引收录[工作簿](../survey/Loop_Transformer_Landscape.xlsx) `All_Papers` 的全部 146 项非空简称，并保留[130 篇选读](../survey/reading-list.csv)和[43 篇近期增量](../survey/latest-papers.csv)中的检索别名；三份清单有重叠。同一论文只列一次，另补只在题名、摘要、案例或引文中出现的具名算法。中文要点以工作簿的“中文核心思想”列为基础，并为只有题名的工作补写释义。查 `UpLoop`、`RecRec` 或 `LOOM` 时请同时看论文链接。

[F01 奠基](#family-F01) · [F02 理论](#family-F02) · [F03 预训练](#family-F03) · [F04 循环 MoE](#family-F04) · [F05 稳定性](#family-F05) · [F06 自适应计算](#family-F06) · [F07 改造](#family-F07) · [F08 推理效率](#family-F08) · [F09 后训练](#family-F09) · [F10 可解释性](#family-F10) · [F11 微型推理器](#family-F11) · [F12 跨模态](#family-F12) · [F13 相邻路线](#family-F13)

### F01 · 奠基与前身

<a id="family-F01"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| ACT | [Adaptive Computation Time for Recurrent Neural Networks](https://arxiv.org/abs/1603.08983) | 为 RNN 每一步学习停机概率，按输入难度决定计算步数，是此后所有自适应停机的源头 |
| ALBERT | [ALBERT: A Lite BERT for Self-supervised Learning of Language Representations](https://arxiv.org/abs/1909.11942) | 跨层参数共享 + 嵌入分解，用于压缩 BERT |
| CoTFormer | [CoTFormer: A Chain-of-Thought Driven Architecture with Budget-Adaptive Computation Cost at Inference](https://arxiv.org/abs/2310.10845) | 把“CoT 式重复调用”做成架构，按 token 重复计算并支持预算自适应 |
| Deep Thinking (Easy→Hard)；DeepThinking | [Can You Learn an Algorithm? Generalizing from Easy to Hard Problems with Recurrent Networks](https://arxiv.org/abs/2106.04537) | 训练时少迭代、测试时多迭代的循环网络，实现从易到难的逻辑外推 |
| DEQ | [Deep Equilibrium Models](https://arxiv.org/abs/1909.01377) | 用不动点求解代替显式展开，隐式微分使训练内存与“深度”无关 |
| MoEUT | [MoEUT: Mixture-of-Experts Universal Transformers](https://arxiv.org/abs/2405.16039) | MoE 化的共享层 Universal Transformer |
| Neural GPU；NeuralGPU | [Neural GPUs Learn Algorithms](https://arxiv.org/abs/1511.08228) | 卷积门控递归单元在状态上反复迭代，学习算法并外推到更长输入 |
| Path-independent equilibrium | [Path Independent Equilibrium Models Can Better Exploit Test-Time Computation](https://arxiv.org/abs/2211.09961) | 比较不同初值到达同一平衡解的模型，研究额外测试计算何时有效。 |
| PonderNet | [PonderNet: Learning to Ponder](https://arxiv.org/abs/2107.05407) | 把停机建模为概率分布并加几何先验正则，得到无偏梯度的自适应计算 |
| Recall + Progressive Training；Recall | [End-to-end Algorithm Synthesis with Recurrent Networks: Logical Extrapolation Without Overthinking](https://arxiv.org/abs/2202.05826) | 输入注入（recall）+ 渐进式损失，避免多迭代后的“过度思考”退化 |
| Sparse Universal Transformer；SparseUT | [Sparse Universal Transformer](https://arxiv.org/abs/2310.07096) | 将 UT 与稀疏 MoE 及停机结合，降低 UT 的计算开销 |
| Universal Transformer；UT | [Universal Transformers](https://arxiv.org/abs/1807.03819) | 同一 Transformer 块沿“时间步”重复作用于全部位置，加入时间步坐标嵌入与 ACT 自适应停机，首次把循环深度引入 Transformer |

### F02 · 理论：表达力 / ICL / 长度泛化

<a id="family-F02"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| BUT | [Universal Transformers Need Memory: Depth-State Trade-offs in Adaptive Recursive Reasoning](https://arxiv.org/abs/2604.21999) | 用只携带当前隐状态的 Block Universal Transformer 对照带额外记忆的递归模型。 |
| DiscoLoop | [DiscoLoop: Looping Discrete Embeddings and Continuous Hidden States for Multi-hop Reasoning](https://arxiv.org/abs/2607.00341) | 多跳推理时同时循环离散嵌入和连续隐状态。 |
| Graph-Algorithms | [Simulation of Graph Algorithms with Looped Transformers](https://arxiv.org/abs/2402.01107) | 把经典图算法的多轮更新写成循环 Transformer，以比较可表示的算法而非基准得分。 |
| Iso-Depth Scaling Law (φ)；Iso-Depth | [How Much Is One Recurrence Worth? Iso-Depth Scaling Laws for Looped Language Models](https://arxiv.org/abs/2604.21106) | 等深度扩展律 L=E+A(N_once+r^φ N_rec)^-α+BD^-β 量化“一次循环值多少独立参数” |
| LMC / Dense+Mem | [Repeated Shared Access Enables Grokking, but Edit Propagation Depends on an Addressable Memory](https://arxiv.org/abs/2606.20737) | 将共享记忆和循环骨干分别开关，检验收益究竟来自记忆还是参数复用。 |
| Looped TF as Programmable Computers；Programmable-Computers | [Looped Transformers as Programmable Computers](https://arxiv.org/abs/2301.13196) | 通过编程权重并放入循环，13 层循环 Transformer 可执行迭代算法、模拟通用计算机 |
| Looped TF for Length Generalization；Length-Generalization | [Looped Transformers for Length Generalization](https://arxiv.org/abs/2409.15647) | 自适应步数的循环 Transformer 随问题长度增加迭代 |
| Looped TF Learn Learning Algorithms；Looped-ICL | [Looped Transformers are Better at Learning Learning Algorithms](https://arxiv.org/abs/2311.12424) | 循环 Transformer 学习 ICL 中的迭代学习算法 |
| LSTM-UT | [Storing Is Not Remembering: LSTM-UT and Bounded Gated Memory for Looped Transformers](https://arxiv.org/abs/2609.19521) | 为共享的 UT 增加有界门控记忆，区分“算得更深”与“记得更久”。 |
| Multi-Step-GD | [Can Looped Transformers Learn to Implement Multi-step Gradient Descent for In-context Learning?](https://arxiv.org/abs/2410.08292) | 让同一块在上下文示例上多步更新，检验它是否学会梯度下降式计算。 |
| PAR | [PAR: Progress-Aligned Recurrence for Length Generalization in State Tracking](https://arxiv.org/abs/2610.27628) | 按已完成的计算进度对齐递归，研究状态跟踪的长度泛化。 |
| Reasoning with Latent Thoughts；Latent-Thoughts | [Reasoning with Latent Thoughts: On the Power of Looped Transformers](https://arxiv.org/abs/2502.17416) | 证明许多推理问题需要的是深度而非参数：k 层循环 L 次≈kL 层，循环模型可模拟 T 步 CoT |
| RLT（递归编解码） | [Recurrent Looped Transformer](https://arxiv.org/abs/2610.07591) | 以并行因果编码器与递归解码器分工处理序列状态；不同于 Rectified Looped Transformer。 |
| SpiralFormer | [SpiralFormer: Looped Transformers Can Learn Hierarchical Dependencies via Multi-Resolution Recursion](https://arxiv.org/abs/2602.11698) | 在多种分辨率上递归处理信息，以学习层次依赖。 |
| Timestep-Encoding | [On Expressive Power of Looped Transformers: Theoretical Analysis and Enhancement via Timestep Encoding](https://arxiv.org/abs/2410.01405) | 向共享层提供当前迭代编号，研究它如何改变模型的表达能力。 |
| To CoT or To Loop?；CoT-vs-Loop | [To CoT or To Loop? A Formal Comparison Between Chain-of-Thought and Looped Transformers](https://arxiv.org/abs/2505.19245) | 形式化比较 CoT 与循环 Transformer |
| What Makes Recurrence Generalize Across Lengths?；Recurrence-Generalization | [What Makes Recurrence Generalize Across Lengths?](https://arxiv.org/abs/2611.29171) | 状态追踪任务上递归长度泛化的条件 |
| Why Looped &gt; Non-recursive | [What Makes Looped Transformers Perform Better Than Non-Recursive Ones](https://arxiv.org/abs/2510.10089) | 损失景观视角：循环诱导 River-V-Valley 偏置 |

### F03 · 规模化预训练与架构（稠密为主）

<a id="family-F03"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| Accordion | [Accordion: Elastic-Depth Inference via Fixed-Prefix Layer Looping](https://arxiv.org/abs/2610.32492) | 通过循环固定的前部层提供弹性深度的推理。 |
| Adaptive Loops & Memory | [Adaptive Loops and Memory in Transformers: Think Harder or Know More?](https://arxiv.org/abs/2603.08391) | 比较“多想（循环）”与“多记（记忆库）” |
| ARLoop | [ARLoop: Fully-Open Pre-trained Looped Transformers with Attention Residuals](https://arxiv.org/abs/2611.05234) | 深度方向注意力残差（attention residuals）替代简单残差，完全开源的循环预训练模型 |
| AsymLoop | [Asymmetric Looped Transformers: Fixed Global Representations for an Iterative Decoder](https://arxiv.org/abs/2610.28489) | 不对称循环：编码器只运行一次并提供全局 KV，解码侧再递归细化状态。 |
| BRT | [Block Recursive Transformers for Structured Parameter Sharing](https://arxiv.org/abs/2610.24998) | 分块递归：相邻层为一块，反复执行这一块后再进入下一块。 |
| Dory1.0-4B | [Dory1.0-4B: A Looped Normalized-GPT](https://arxiv.org/abs/2611.03998) | nGPT 骨干 + 滑窗/全注意力交错，input–shared recurrent–output 三段；难度感知循环课程 RLVR；只缓存最后一轮 KV |
| Dreamer | [Depth-Recurrent Attention Mixtures: Giving Latent Reasoning the Attention it Deserves](https://arxiv.org/abs/2601.21582) | 把序列注意力、沿深度注意力和稀疏专家注意力组合，改进共享块间的信息交换。 |
| Dual-Path | [A Dual-Path Architecture for Scaling Compute and Capacity in LLMs](https://arxiv.org/abs/2605.30202) | 并联“深”循环子层与“宽”FFN，并学习门控分流 token |
| Dual-Slot | [Dual-Slot: From Serial Loops to Parallel Slots in Language Models](https://arxiv.org/abs/2610.25086) | 用并行状态槽取代部分串行循环依赖。 |
| Huginn-0125 (Recurrent Depth)；Huginn | [Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach](https://arxiv.org/abs/2502.05171) | Prelude–Core–Coda 三段式，核心块训练时随机循环（均值 32）+截断反传，推理时可展开到任意深度，在潜空间扩展测试时计算 |
| Hyperloop Transformer；Hyperloop | [Hyperloop Transformers](https://arxiv.org/abs/2604.21254) | 循环中间块 + 超连接（矩阵值残差流） |
| InfuseLoop | [InfuseLoop: Cross-Trajectory Latent Injection for Scalable Parallel Looped Transformers](https://arxiv.org/abs/2611.22426) | 跨轨迹潜在注入，解决并行循环（PLT）随深度扩展差的问题 |
| Latent Recurrent Transformer | [Latent Recurrent Transformer: Architecture Exploration, Training Strategies, and Scaling Behavior](https://arxiv.org/abs/2605.26797) | LRT 将前一个 token 的高层隐状态作为递归记忆，补充普通自回归 Transformer。 |
| Loopback Transformer；Loopback | [Loopback Transformer: Towards a Unified View of Residual Looped Transformers](https://arxiv.org/abs/2611.07226) | 统一残差循环 Transformer 的视角，设计循环结果的复用方式 |
| LoopCoder-v2 | [LoopCoder-v2: Only Loop Once for Efficient Test-Time Computation Scaling](https://arxiv.org/abs/2606.18023) | 7B PLT 代码模型，系统研究循环数；诊断第 3+ 轮退化来自 PLT 的位置偏移代价；Thinking 模式与循环超加性 |
| Looped GPT-BERT | [Looped GPT-BERT: Trading Parameters for Computation in Small Language Modeling](https://arxiv.org/abs/2609.09691) | 考察小语言模型中以共享层多算几遍替代增加独立参数。 |
| Looped Models Done Right I | [Towards Looped Models Done Right, Part I: Topology, Input Injection, Recurrent-State Design](https://arxiv.org/abs/2610.23036) | 拆解循环拓扑、输入注入与递归状态设计 |
| LoopVL | [LoopVL: Recurrent Visual Intelligence](https://arxiv.org/abs/2609.38426) | 用视觉内部递归改善视觉理解，以模型原名收录。 |
| Metis-1.6 | [Think Twice: The Metis-1.6 Technical Report](https://arxiv.org/abs/2610.37903) | 单人构建的混合 Mamba-2/注意力 MoE，整栈每 token 运行两次 |
| Mobius Learning | [Mobius Learning: Cyclic Depth Folding in Transformers](https://arxiv.org/abs/2607.17843) | 用循环式深度折叠组织层的重用，改变参数对应的执行顺序。 |
| MoLT（Mixture-of-Loops Transformer）；MoLT | [Mixture-of-Loops Transformer](https://arxiv.org/abs/2611.34923) | 以 KV 作为跨循环/跨深度记忆（MoLA）；MoLT-R/MoLT-KV/U-MoLT 三变体，MoL 单次遍历解码 |
| Nanbeige4.2-3B | [Nanbeige4.2-3B: Unlocking Agentic Capabilities in a Compact Model](https://arxiv.org/abs/2607.22083) | 28T tokens 从头预训练的循环 Transformer，层栈复用增加容量，面向 Agent 产品化 |
| Ouro (LoopLM)；Ouro | [Scaling Latent Reasoning via Looped Language Models](https://arxiv.org/abs/2510.25741) | 把推理内建于预训练：共享层栈潜空间迭代 R=4 + 熵正则的学习式深度分配（退出门） |
| StateLoop | [StateLoop: Persistent State for Looped Transformers](https://arxiv.org/abs/2610.35544) | 跨循环保留持久状态，使后续轮次能访问早期写入的信息。 |

### F04 · 循环 MoE

<a id="family-F04"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| DuoMI | [DuoMI: Dual Mutual Information Regularization for Expert Reuse in Looped Transformers](https://arxiv.org/abs/2611.33952) | 双互信息正则：约束跨轮专家路由的边缘依赖与 token 级切换率 |
| Foil (How to Loop MoE)；Foil | [How to Loop MoE: Flatten the Experts, Untie the Attention](https://arxiv.org/abs/2609.35751) | 展平专家（专家层减半、每层专家与循环数翻倍）+ 每轮解绑注意力 |
| LatentLoop | [LatentLoop: Scaling Looped MoE Models with Asymmetric Compute Allocation](https://arxiv.org/abs/2610.19975) | 循环 MoE 的非对称算力分配 |
| LOOM (Looping Beyond Twice)；LOOM | [Looping Beyond Twice: A Scalable Recipe for Looped Mixture-of-Experts](https://arxiv.org/abs/2610.01153) | LOOM：多轮 MoE 通过残差缩放和重复注入输入控制方差，各轮用独立路由器；不要与跨轮记忆 LooM 混淆。 |
| Looped MoE under Matched Budgets；Matched-Budget-MoE | [Scaling Looped MoE Language Models under Matched Budgets: Information Flow and Parameter Allocation](https://arxiv.org/abs/2611.34276) | 门控内循环状态更新 + 跨阶段残差；单次 Core 占展开深度 25–35%，把省下参数转为更多路由专家 |
| Loopie (Loop the Loopies!)；Loopie | [Loop the Loopies!](https://arxiv.org/abs/2607.16051) | Loopie 重复访问每层再前进，以实测训练步时匹配对照。作者把有监督预训练阶段称为 SPT。 |
| LoopMoE | [LoopMoE: Unifying Iterative Computation with Mixture-of-Experts for Language Modeling](https://arxiv.org/abs/2606.04438) | 统一迭代计算与 MoE |
| LoopTitan | [LoopTitan: What Does Parameter Revisit Buy a Mixture-of-Experts?](https://arxiv.org/abs/2611.34821) | 研究“参数重访”能为 MoE 带来什么（Phase-1 技术报告，含项目页、代码与模型） |
| Scaling Laws for Looped MoE；MoE-Scaling | [Scaling Laws for Looped Mixture of Experts](https://arxiv.org/abs/2609.40316) | 联合拟合稀疏度与递归两条扩展轴 |
| SMELT | [SMELT: Scaling Laws for Compute-Matched MoE Looped Transformers](https://arxiv.org/abs/2609.01343) | 同时匹配 FLOPs/参数/KV 的循环 MoE 扩展律，中段一半层循环两次 |
| Tying the Loop；Tying-the-Loop | [Tying the Loop -- Tied Expert Layers in Mixture-of-Experts Language Models](https://arxiv.org/abs/2606.16825) | 在 MoE 中绑定（复用）专家层 |

### F05 · 训练稳定性与不动点动力学

<a id="family-F05"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| Attractor Models；Attractor | [Solve the Loop: Attractor Models for Language and Reasoning](https://arxiv.org/abs/2605.12466) | 把循环训练成吸引子/不动点迭代，隐式微分使训练内存与有效深度无关 |
| DART | [DART: Distributional Adversarial Recurrent Training for Algorithm Learning](https://arxiv.org/abs/2609.05988) | 对候选解的分布进行对抗式递归训练，用于研究算法学习中的有效解稀少问题。 |
| DeepLoop | [DeepLoop: Depth Scaling for Looped Transformers](https://arxiv.org/abs/2607.13491) | Post-LN DeepNorm 指数随循环数由 1/4 升到 1/2：α=(2N)^1/2，β=(8N)^-1/2 |
| Fixed-Point Perspective；Fixed-Point-Perspective | [How to build and train your recurrent-depth model: A fixed-point perspective](https://arxiv.org/abs/2611.31513) | 用 Halpern 迭代解释输入注入与截断窗口，并提出 Sparrow 优化器。 |
| Fixed-Point Reasoners；Fixed-Point-Reasoners | [Fixed-Point Reasoners: Stable and Adaptive Deep Looped Transformers](https://arxiv.org/abs/2606.18206) | pre-norm + 残差缩放 + 以不动点收敛作为停机 |
| Fully Looped Transformer；Fully-Looped | [Simply Stabilizing the Loop via Fully Looped Transformer](https://arxiv.org/abs/2605.18797) | 循环间信号分发到所有层 + 注意力注入（无参改造） |
| GFPR | [Reasoning on the Simplex: Geometric Fixed-Point Models](https://arxiv.org/abs/2609.33540) | 把迭代状态约束在预测概率的单纯形上，寻找几何不动点。 |
| ImR | [Invariant-Measure Reasoners: Stable Representations for Latent Reasoning](https://arxiv.org/abs/2610.10996) | 以不变测度而非单一静止点定义稳定性；轨迹仍可在稳定分布内移动。 |
| InfiLoop | [Scaling to Tens of Thousands of Test-Time Iterations with Loop-Native Attention Residuals](https://arxiv.org/abs/2610.11570) | 用专为多轮调用设计的注意力残差研究训练范围外的大量测试迭代。 |
| Loop-Count Schedules；Loop-Count-Schedules | [Loop-Count Schedules in Looped Transformers: An Empirical Study](https://arxiv.org/abs/2611.29704) | 训练时循环数调度：采样下界（是否含 R=1）决定每次额外循环是“整层”还是“小修正” |
| Loop-μP（残差缩放）；Loop-muP | [On the Residual Scaling of Looped Transformers: Stability and Transferability](https://arxiv.org/abs/2606.18524) | 无限宽极限下，残差乘 1/N 且学习率与循环数 N 无关是唯一稳定且最大更新的参数化；与深度因子 L^-1/2 组合 |
| Rectified Looped Transformer；Rectified-Loop | [Rectified Looped Transformer](https://arxiv.org/abs/2611.16265) | RLT（Rectified）：用流匹配启发的插值反馈抑制重复更新中的尺度增长；与另一篇同缩写的递归编解码器不同。 |
| SCORE | [SCORE: Replacing Layer Stacking with Contractive Recurrent Depth](https://arxiv.org/abs/2603.10544) | 跳连 ODE 递归嵌入：用具收缩性的重复更新替换逐层堆叠。 |
| STARS（ICML'26）；STARS | [Stabilizing Recurrent Dynamics for Test-Time Scalable Latent Reasoning in Looped Language Models](https://arxiv.org/abs/2605.26733) | Jacobian 谱半径正则 + 随机循环采样，使潜状态收敛到渐近稳定不动点 |
| Think Shallow, Solve Deep；Think-Shallow-Solve-Deep | [Think Shallow, Solve Deep: Controlling Recurrent Dynamics for Reliable Test-Time Depth](https://arxiv.org/abs/2608.18222) | 把算子分为 settling / marginal / drifting，判断额外深度是否安全 |
| Truncate or Not?（扩展律）；Truncate-or-Not | [Truncate or Not? A Scaling Study of Looped Transformers with Truncated Backpropagation](https://arxiv.org/abs/2610.26030) | ~600 次训练联合改变规模/数据/前向与反向循环数，拟合含截断反传的统一扩展律 |

### F06 · 自适应计算与停机

<a id="family-F06"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| AdaLoop | [AdaLoop: Adaptive-Depth Latent Reasoning for Audio Language Models](https://arxiv.org/abs/2610.06949) | 按输入为音频语言模型分配额外的隐空间推理轮次。 |
| ALoDLM | [ALoDLM: Adaptively Looped Diffusion Language Models](https://arxiv.org/abs/2610.04198) | 给扩散语言模型分配自适应循环深度。 |
| bioMoR | [bioMoR: Biology-Guided Mixture-of-Recursions for Effective Genomic Learning](https://arxiv.org/abs/2608.06727) | 在基因组序列表征中研究由生物学信号指导的递归深度分配。 |
| Depth as a Candidate Source；Depth-Candidates | [Depth as a Candidate Source: Portfolio Allocation for Recurrent Test-Time Scaling in Large Language Models](https://arxiv.org/abs/2611.12293) | 深递归可能丢失浅层已得的正确解，把不同深度视为候选组合分配 |
| Do Halting Heads Save Compute?；Halting-Head-Audit | [Do Halting Heads Really Save Compute in Looped Language Models?](https://arxiv.org/abs/2610.32246) | 复核停机头的真实节省 |
| Dynamic K-Head | [Dynamic K-Head: Difficulty-Supervised Budget Selection for Continuous Latent Reasoning](https://arxiv.org/abs/2610.17679) | 学习从难度信号预测可用预算 K，在连续潜推理中分配深度。 |
| Elastic Latent Recurrence / Koi-4B；ELR | [One Model to Loop Them All: Elastic Latent Recurrence for Language Models](https://arxiv.org/abs/2610.12582) | 一个 checkpoint 支持多循环数；MoE 中后续循环复用首轮专家路由 |
| ElTab | [ElTab: Elastically Looped Tabular Transformers](https://arxiv.org/abs/2610.41819) | 在表格 Transformer 中使用弹性循环，在预测时调节深度。 |
| ERM | [Energy-guided Recursive Model](https://arxiv.org/abs/2607.10128) | 用能量函数给局部及全局候选结构评分，引导递归求解。 |
| FlexLoop | [FlexLoop: Depth-Elastic Looped Policies for Adaptive Test-Time Computation in Deep RL](https://arxiv.org/abs/2609.34488) | 强化学习策略可为一次决策选择不同深度，而非固定前向计算量。 |
| FLUENT | [Practice Makes Fluent: Learning to Use Earlier Predictions in Looped Models](https://arxiv.org/abs/2611.33722) | “熟能生巧”：把末轮预测蒸馏到早退出，并训练退出门 |
| Halting-Head-Audit；Halting-Gates | [Adaptive Depth in Looped Transformers: Diagnosing Learned Halting Gates and Trajectory Readouts](https://arxiv.org/abs/2607.20519) | 比较学习的停机门与轨迹读出，检验早退信号是否真的能分配预算。 |
| LEV | [LEV: Thinking Fast and Deep with Looped Decision Models](https://arxiv.org/abs/2610.20951) | 让同一个决策模型按轮次读取候选选项，并联合监督各轮判断。 |
| LoL | [Library of Layers (LoL): Adaptively Ordering Transformer Layers at Runtime](https://arxiv.org/abs/2611.03526) | 层库：在运行时自适应选择下一层的执行顺序。 |
| Looped Actor | [Looped Actor: Depth-Recurrent Reasoning Models for Reinforcement Learning](https://arxiv.org/abs/2609.37432) | 在强化学习的动作策略内部使用递归深度，不等于与环境多交互一步。 |
| LoopFormer（ICLR'26）；LoopFormer | [LoopFormer: Elastic-Depth Looped Transformers for Latent Reasoning via Shortcut Modulation](https://arxiv.org/abs/2602.11451) | 捷径一致性（shortcut modulation）训练对齐不同长度的循环轨迹 |
| LoopLook / Mixture-of-Looks (MoL) | [Loop to Look Better: Learning Adaptive Depth for Question-Guided Perception in Vision-Language Models](https://arxiv.org/abs/2610.30824) | 以问题表示指导视觉编码器重访局部层；按视觉 token 选择是否再看，与 Mixture-of-LoRAs 或 Mixture-of-Loops 均不同。 |
| LoopMoEVR | [LoopMoEVR: Loop-Based Degradation-Aware Mixture-of-Experts for Unified UHD Video Restoration](https://arxiv.org/abs/2610.05109) | 面向超高清视频修复，按退化情况调用循环混合专家。 |
| Mixture-of-Recursions (MoR)；MoR | [Mixture-of-Recursions: Learning Dynamic Recursive Depths for Adaptive Token-Level Computation](https://arxiv.org/abs/2507.10524) | 轻量路由器为每个 token 分配递归深度，仅对活跃 token 计算注意力/KV，并有 KV 共享变体 |
| MoR-MLLM | [MoR-MLLM: Mixture of Recursions for Efficient Multimodal Large Language Models](https://arxiv.org/abs/2610.08830) | 将混合递归深度路由用于大型多模态模型。 |
| R-MDMs | [Recursive Scaling in Masked Diffusion Models](https://arxiv.org/abs/2606.18022) | 将递归共享引入掩码扩散模型，研究加深去噪计算与参数增长的区别。 |
| RecurTrace | [RecurTrace: Adaptive Latent Reasoning with Loop-Time Memory](https://arxiv.org/abs/2609.03379) | 循环记忆注意力（读取自身早期循环状态）+ oracle 监督停机头 |
| Spherical FPR | [Spherical Fixed-Point Reasoners: Adaptive Loop Halting on the Hypersphere](https://arxiv.org/abs/2610.25646) | 将不动点状态限制在超球面上，通过轨迹自适应停机。 |
| SwiftLoop | [SwiftLoop: Selective Refinement for Adaptive Implicit Reasoning in Looped Transformers](https://arxiv.org/abs/2611.31481) | 位置级冻结：在循环深度与活跃宽度两维自适应分配计算 |
| Think-at-Hard (TaH)；Think-at-Hard | [Think-at-Hard: Dynamic Looped Transformers for Improved Reasoning](https://arxiv.org/abs/2511.08577) | 发现“潜在过度思考”，仅在难 token 上额外迭代（决策器 + LoRA） |

### F07 · 改造升级与免训练

<a id="family-F07"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| Continuum-LM | [Dynamic System Inspired Continuous Large Language Model for AI4Science Tasks](https://arxiv.org/abs/2610.26959) | 从连续动力系统角度构造用于科学任务的语言模型。 |
| LoopCD | [LoopCD: Loop-wise Contrastive Decoding for Improving Reasoning in Looped Language Models](https://arxiv.org/abs/2609.24196) | 让不同轮次的预测分布作对比，以改进解码读出。 |
| LoopRes | [Unlocking the Power of Loops in Pretrained LLMs with Loop Residuals](https://arxiv.org/abs/2611.31094) | 基于注意力残差，循环层可直接注意早期循环输出，使预训练 LLM 循环化获得显著增益 |
| MACRO | [MACRO: Markov Chain Routing of Transformer Layers](https://arxiv.org/abs/2608.05872) | 用马尔可夫链路由决定下一步访问哪一个 Transformer 层。 |
| MoL（适配器） | [Improving Recursive Transformers with Mixture of LoRAs](https://arxiv.org/abs/2512.12880) | 在共享前馈网络中选择低秩适配器专家，让不同递归步保留不同的变换。 |
| Ouroboros | [Ouroboros: Dynamic Weight Generation for Recursive Transformers via Input-Conditioned LoRA Modulation](https://arxiv.org/abs/2604.02051) | 由输入调制 LoRA，动态改变共享块的有效权重；不是 Ouro 模型的全称。 |
| Penelope | [Penelope: Localized Latent Recurrence for Efficient Structured Reasoning](https://arxiv.org/abs/2607.25915) | 将潜在重复计算集中于局部，以应对结构化推理问题。 |
| Program-of-Layers（ICML'26）；Program-of-Layers | [Skip a Layer or Loop It? Learning Program-of-Layers in LLMs](https://arxiv.org/abs/2606.06574) | 小网络为每个输入生成“跳过/重复哪些层”的程序 |
| Relaxed Recursive Transformers；Relaxed-Recursion | [Relaxed Recursive Transformers: Effective Parameter Sharing with Layer-wise LoRA](https://arxiv.org/abs/2410.20672) | 把预训练模型（如 Gemma 2B）改为共享块 + 逐层 LoRA “松弛”共享约束，并提出连续深度批处理 |
| Relit | [Think Deep, Speak Once: Relit, A Recursive Latent Implicit Transformer Framework](https://arxiv.org/abs/2608.08113) | 递归潜在隐式 Transformer：增加隐计算，不要求每轮都输出文字。 |
| RELOAD（Typed Decision Models）；RELOAD | [Extending Reasoning in Typed Decision Models via Looping](https://arxiv.org/abs/2611.07736) | 对判别式决策模型的中段块做阻尼循环并微调 |
| Retrofitted Recurrence；Retrofitted-Recurrence | [Teaching Pretrained Language Models to Think Deeper with Retrofitted Recurrence](https://arxiv.org/abs/2511.07384) | 课程式逐步增加循环数，把预训练模型改造为深度递归模型 |
| There Is No Free Loop；No-Free-Loop | [There Is No Free Loop: When Does Looping a Trained Model Pay for Its Inference Compute?](https://arxiv.org/abs/2610.42030) | 检验事后循环预训练模型是否值回推理成本 |
| Training-Free Looped Transformers；Training-Free-Loops | [Training-Free Looped Transformers](https://arxiv.org/abs/2605.23872) | 推理时包装器循环冻结模型中段连续层（零训练）；把层看作欧拉步，用 RK 子步/阻尼更新而非简单重复 |
| T²MLR / T^2MLR；T2MLR | [T^2MLR: Transformer with Temporal Middle-Layer Recurrence](https://arxiv.org/abs/2607.15178) | 沿时间复用中层状态；“时间上的递归”与只在单个词位上加深不同。 |
| UpLoop（Gated Loop）；UpLoop-Gated | [UpLoop: Upcycling Large Language Models with Gated Loop](https://arxiv.org/abs/2610.25004) | 门控层级循环改造现有 LLM |
| UpLoop（Upcycling）；UpLoop-Upcycling | [UpLoop: Training Looped Transformers via Upcycling at No Extra Pretraining Compute](https://arxiv.org/abs/2610.41720) | 零额外预训练算力的循环 upcycling |

### F08 · 推理效率与部署

<a id="family-F08"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| BeNice! | [BeNice! Closing Looping's Inference-Memory Gap via KV-Sharing](https://arxiv.org/abs/2610.31633) | 跨循环 KV 共享，可与 MLA/KDA/FP8/NVFP4 量化组合 |
| CHASE | [CHASE: Cache-Hole-Adapted Skip Exit for Looped State-Space Language Models](https://arxiv.org/abs/2607.10110) | 面向循环状态空间语言模型的跳过/退出策略，处理提前退出产生的缓存缺口。 |
| CopyLoop | [CopyLoop: Fast Looped Transformer Decoding via Context Copying and Shallow Screening](https://arxiv.org/abs/2610.38822) | 利用上下文复制提出候选，以浅层筛选加快循环解码。 |
| FlashLoop | [FlashLoop: Fast and Memory-Efficient Looped Transformers via Lazy Updates](https://arxiv.org/abs/2609.29812) | 以惰性更新减少共享层反复执行时的计算或内存成本。 |
| Floodgates（Looped = Fast MTP）；Floodgates | [Looped Models are Fast Multi-Token Predictors](https://arxiv.org/abs/2611.33896) | 浅循环可并行草拟多个未来 token，LoRA 学习，自投机无损解码 |
| FlyingStart | [FlyingStart: Learned Cross-Token Warm Starts for Fixed-Point Decoding in Recurrent-Depth Language Models](https://arxiv.org/abs/2611.34492) | 为不动点解码学习跨 token 的线性暖启动，不改停机准则 |
| Fold the Loop；Fold-the-Loop | [Fold the Loop: Decoding-Time KV Memory for Looped Vision-Language Models](https://arxiv.org/abs/2611.25369) | 循环视觉语言模型的解码期 KV 记忆 |
| HLA | [Hybrid Latent Attention for Looped Language Models](https://arxiv.org/abs/2610.07940) | 混合潜在注意力：近窗保存精确 KV，较远 token 以紧凑潜表示供各轮查询。 |
| KV Replay for Depth-Recurrent LMs；KV-Replay | [Architectures and KV Replay for Depth-Recurrent Language Models](https://arxiv.org/abs/2611.19446) | 混合 mLSTM/Gated DeltaNet 循环 + 注意力锚点，研究 KV 重放降低内存 |
| Late Entry；Late-Entry | [Late Entry in Looped Language Models](https://arxiv.org/abs/2611.24576) | 新 token 跳过前几轮、直接进入后 K 轮并读取深层 KV（与早退相反） |
| LooM | [LooM: Loop-Invariant Memory for Causal Encoder-Decoder Language Models](https://arxiv.org/abs/2611.06835) | 在因果编码器—解码器中构建跨轮不变的记忆；不同于多轮专家模型 LOOM。 |
| LoopAhead | [LoopAhead: Speculating Ahead for Faster Decoding in Looped Language Models](https://arxiv.org/abs/2610.21594) | 提前推测候选计算，使循环语言模型解码时能重叠部分工作。 |
| LoopCache | [LoopCache: Accelerating Long-Context Self-Speculative Decoding for Looped Transformers](https://arxiv.org/abs/2611.24301) | 长上下文自投机解码加速 |
| LoopDuet | [Not All Loops Cost the Same: Phase-Dependent Depth for Serving Looped Transformers](https://arxiv.org/abs/2611.07211) | 预填充和逐词解码可选择不同轮数，分别控制两个阶段的成本。 |
| Looped Causal Encoder-Decoder；Looped-CED | [Looping Deeper Without Growing the KV Cache: Recurrent Depth for Causal Encoder-Decoders](https://arxiv.org/abs/2611.13378) | 把递归放在稀疏编码器以实现零轮次 KV 增长 |
| Looped Latent Attention (LLA)；LLA | [Looped Latent Attention: Cross-Loop KV Compression for Looped Transformers](https://arxiv.org/abs/2607.15456) | 跨循环 KV 轨迹低秩，SVD 编解码压缩循环维 |
| LoopFill | [LoopFill: Pipelined Multi-Token Speculative Decoding for Looped Transformers](https://arxiv.org/abs/2611.19649) | 流水线式多 token 投机解码 |
| LoopFold | [LoopFold: Parallelizing Recurrent Depth in Looped Transformers](https://arxiv.org/abs/2610.35556) | 把递归深度折叠为“串行阶段 + 并行计算” |
| LoopKV | [LoopKV: Loop-Aware KV Cache Compression for Serving Looped Transformers](https://arxiv.org/abs/2611.04137) | 循环感知的 KV 压缩 + vLLM 融合核 |
| LoopPrune | [LoopPrune: Recurrent Pruning for Looped Diffusion Transformers](https://arxiv.org/abs/2611.22757) | 循环 DiT 的递归剪枝 |
| LoopQ | [LoopQ: Quantization for Recursive Transformers](https://arxiv.org/abs/2605.16343) | 首个循环 LM 系统量化研究 |
| LoopQuant | [LoopQuant: Accurate and Efficient Post-Training Quantization for Looped Transformers](https://arxiv.org/abs/2610.16368) | 针对循环语言模型的训练后量化，重点处理重复调用带来的误差。 |
| LoopSkim | [LoopSkim: Lossless Multi-Depth Speculative Decoding for Looped Language Models](https://arxiv.org/abs/2611.19896) | 无损多深度投机解码 |
| LoopSpec | [LoopSpec: Pipelined Self-Speculative Decoding for Looped Transformers](https://arxiv.org/abs/2609.17184) | 用流水线安排浅轮草拟与深轮验证，减少串行解码的等待。 |
| LoopVQ | [LoopVQ: Sub 1-bit KV Cache Quantization for Looped Transformers](https://arxiv.org/abs/2611.05304) | 亚 1-bit KV 量化 |
| Loopy | [Loopy: Low-Bit Quantization Framework for Looped Language Models](https://arxiv.org/abs/2610.05265) | 循环语言模型的低位宽量化框架，处理重复变换中的量化影响。 |
| LoopZip | [LoopZip: Visual Token Compression for Efficient Looped Vision-Language Models](https://arxiv.org/abs/2611.22728) | 循环 VLM 的视觉 token 压缩 |
| LT2 | [LT2: Linear-Time Looped Transformers](https://arxiv.org/abs/2605.20670) | 线性/稀疏注意力 + 循环：循环让线性注意力迭代精炼记忆、让稀疏注意力扩大感受野 |
| MELT | [Memory-Efficient Looped Transformer: Decoupling Compute from Memory in Looped Language Models](https://arxiv.org/abs/2605.07721) | 每层一份共享 KV + 门控更新，解耦计算与内存 |
| MergeOver | [MergeOver: Post-Training Token Merging for Recursive Vision Transformers](https://arxiv.org/abs/2608.13141) | 视觉 Transformer 训练后合并 token，减少循环中需要处理的位置。 |
| PackLoop | [PackLoop: Row-Packed Self-Speculative Decoding for Looped Language Models under Concurrency](https://arxiv.org/abs/2611.30205) | 并发场景下行打包的自投机解码 |
| Parallel Loop Transformer (PLT)；PLT | [Parallel Loop Transformer for Efficient Test-Time Computation Scaling](https://arxiv.org/abs/2510.24824) | 跨循环位置偏移（CLP）让不同循环轮次并行执行，配合共享 KV 的门控滑窗注意力 |
| Parallel Samplers ≈ Diffusion；Parallel-Samplers | [Efficient Parallel Samplers for Recurrent-Depth Models and Their Connection to Diffusion Language Models](https://arxiv.org/abs/2510.14961) | 把循环深度模型视为扩散语言模型，用扩散强制采样器并行生成 |
| RAMP | [RAMP: Recurrent Adaptive Mixed Precision for Efficient Prefill in Recurrent-Depth Language Models](https://arxiv.org/abs/2610.13041) | 预填充时按递归阶段选择混合精度，平衡数值误差和计算成本。 |
| Recency Is the Wrong Axis | [Recency Is the Wrong Axis: A Negative Result on Windowed Deepest-Plane KV Caching in Looped Language Models](https://arxiv.org/abs/2610.34436) | RIPE 缓存：近窗保留各轮、远处仅保留最深轮；这篇负结果检验“最近的一定最值得留”是否成立。 |
| ResidualQuant | [ResidualQuant: KV Cache Quantization for Looped Transformers with 2-Bit Residuals](https://arxiv.org/abs/2610.10381) | 在 KV 缓存里量化残差；文中研究 2-bit 残差而非全部张量一律 2-bit。 |
| ScaleRLT | [ScaleRLT: Exact Log-Probabilities and Fast Deferred Rollouts for Reinforcement Learning on Looped Transformers](https://arxiv.org/abs/2610.34427) | 针对循环策略的强化学习，处理精确对数概率和延迟执行的轨迹采样。 |
| SRFT 2-bit KV（Inkling-2-Mini）；SRFT-KV | [One Million Tokens in 20GB: Calibration-Free 2-Bit SRFT KV-Cache Compression for Looped MoE Inference on Apple Silicon](https://arxiv.org/abs/2611.29092) | 免校准 2-bit SRFT KV 压缩，面向 Apple Silicon 上的循环 MoE |
| T-LoopFormer | [T-LoopFormer: Token-Level Elastic-Depth Looped Transformers with Dynamic Routing](https://arxiv.org/abs/2609.15160) | 按 token 动态路由，避免请求中的所有位置都执行同一深度。 |
| WaveFront Decoding；WaveFront | [WaveFront Decoding: Parallelized Self-Speculative Decoding for Looped Language Models](https://arxiv.org/abs/2609.23033) | 沿循环×token 的波前并行自投机解码 |

### F09 · 后训练、强化学习与安全

<a id="family-F09"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| BoD / Best-of-Depth | [Best-of-Depth: Learning Exploratory Dynamics in Looped Transformers](https://arxiv.org/abs/2611.04663) | 学习可探索的不同深度轨迹，再从候选预测中作选择。 |
| ELGO（Beyond the Last Loop RL）；ELGO | [Beyond the Last Loop: Reinforcement Learning with a Teacher Extrapolated from the Model Itself](https://arxiv.org/abs/2611.31939) | 在 GRPO 上增加来自“外推循环教师”的稠密逐 token 蒸馏 |
| Fewer Loops Remove Refusal | [Running Fewer Loops Removes Refusal Behaviour in Recurrent-Depth Language Models](https://arxiv.org/abs/2610.15218) | 循环深度改变安全行为 |
| Learning from Recurrence；Depth-Preferences | [Learning from Recurrence: Internalizing Depth-Induced Preferences in Looped Language Models](https://arxiv.org/abs/2611.33468) | 用更深递归生成的续写训练共享块单次前向（OLMo-2-1B 改造） |
| Loop Dropout | [Loop Dropout: Regularizing Shared Updates in Looped Language Models](https://arxiv.org/abs/2609.34218) | 训练中随机舍弃部分共享更新，以正则化多轮调用。 |
| LoopMTP | [LoopMTP: A looped transformer guided by latent multi-token prediction](https://arxiv.org/abs/2608.03624) | 第 t 次循环的隐状态与 t 步之后的 token 软对齐（潜在多 token 预测） |
| LoopOPD / D-LoopOPD | [Recurrent Self-Improvement: Dynamic Cross-Loop On-Policy Distillation for Looped Language Models](https://arxiv.org/abs/2610.10623) | 跨轮在策略蒸馏；末轮教师监督中间轮学生，动态版本可调整跨轮监督。 |
| LoopRPT | [LoopRPT: Reinforcement Pre-Training for Looped Language Models](https://arxiv.org/abs/2603.19714) | 强化预训练：把下一 token 预测重写为推理，用 EMA 教师把 RL 信号分配到潜在步 |
| LoOPSD | [LoOPSD: On-Policy Self-Distillation with Looped Teachers](https://arxiv.org/abs/2610.18162) | 以循环版自身为教师做在策略自蒸馏 |
| LOTUS | [Bridging the Gap Between Latent and Explicit Reasoning with Looped Transformers](https://arxiv.org/abs/2606.31779) | 并行处理 K 个潜块，并用金标 CoT token 监督各潜位 |
| Readout-Blind-Spot | [Dense Supervision Is Not Enough: The Readout Blind Spot in Looped Language Models](https://arxiv.org/abs/2606.24898) | 检验即使各层都有监督，中间读出是否仍遗漏潜状态中的有用信息。 |
| RELAY (REasoning through Loop Alignment iterativelY) | [Enhancing Auto-regressive Chain-of-Thought through Loop-Aligned Reasoning](https://arxiv.org/abs/2502.08482) | 把显式推理步骤与隐空间循环轮次对齐，并在对齐点施加中间监督。 |
| RLTT（ICML'26）；RLTT | [Prioritize the Process, Not Just the Outcome: Rewarding Latent Thought Trajectories Improves Reasoning in Looped Language Models](https://arxiv.org/abs/2602.10520) | 指出 GRPO 只给最终潜状态记功；沿潜在思维轨迹分配奖励 |
| Safe at One Loop, Risky at Another | [Safe at One Loop, Risky at Another: Aligning Safety Across Recurrent Depths in Looped Language Models](https://arxiv.org/abs/2610.10625) | 跨递归深度的安全对齐 |
| SanSi | [SanSi: A Looped Typed Decision Model for System 1.5 Thinking](https://arxiv.org/abs/2610.07730) | 带循环的有类型决策模型，以可变深度折中快速与审慎决策。 |
| Self-Distilling Beyond the Last Loop；Beyond-Last-Loop | [The Teacher Is Already Inside: Self-Distilling Looped Language Models Beyond Their Last Loop](https://arxiv.org/abs/2611.32452) | 利用“从首轮外推到末轮”的分布作为比末轮更强的教师进行自蒸馏 |
| SLPO | [SLPO: Scaling Latent Reasoning via a Surrogate Policy](https://arxiv.org/abs/2607.19691) | 用替代的潜策略接口，使结果奖励可以训练自回归模型的连续潜在跃迁。 |
| SWITCH | [Demystifying Hidden-State Recurrence: Switchable Latent Reasoning with On-Policy Reinforcement Learning](https://arxiv.org/abs/2606.13106) | 用边界标记在显式输出和隐状态递归间切换，并用在策略奖励训练。 |

### F10 · 可解释性与潜在动力学

<a id="family-F10"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| Inside the Loop（NeurIPS'26）；Inside-the-Loop | [Inside the Loop: A Mechanistic Study of Weight-Tied Transformers on Depth-Bound Algorithmic Tasks](https://arxiv.org/abs/2610.24135) | 权重共享 Transformer 在深度受限算法任务上的机制研究 |
| Jacobian Lens；Jacobian-Lens | [Looped Transformers under the Jacobian Lens: Does the Global Workspace Survive Recurrence?](https://arxiv.org/abs/2609.01924) | 用 Jacobian lens 检验全局工作空间能否穿越循环 |
| Latent CoT? Decoding Huginn；Decoding-Huginn | [Latent Chain-of-Thought? Decoding the Depth-Recurrent Transformer](https://arxiv.org/abs/2507.02199) | 用 logit lens 等探测 Huginn-3.5B 的潜在 CoT |
| Latent Fact Composition；Latent-Fact-Composition | [Latent Fact Composition under Next-Token Training](https://arxiv.org/abs/2611.21921) | 下一 token 训练下的潜在两跳事实组合（含循环模型对比） |
| Loop-as-a-Bridge | [Loop as a Bridge: Can Looped Transformers Truly Link Representation Space and Natural Language Outputs?](https://arxiv.org/abs/2601.10242) | 检验潜表示的多轮变化与可读自然语言输出是否真的对应。 |
| Prediction-Dynamics | [Prediction Dynamics in Depth-Recurrent Language Models](https://arxiv.org/abs/2609.21383) | 逐轮观察模型预测如何变化，而不是只比较最终层准确率。 |
| Query-Handoff | [Cross-Loop Query Handoff: How Later Loops Redirect Two-Hop Retrieval in the Ouro Looped Language Models](https://arxiv.org/abs/2610.34639) | 检验 Ouro 后续轮次如何重定向查询，完成两跳检索。 |
| SRM | [Stream Recursion Model (SRM)](https://arxiv.org/abs/2609.28809) | 流式递归模型：把持续更新的状态作为计算单元。 |
| Step-Attribution | [Step-resolved data attribution for looped transformers](https://arxiv.org/abs/2602.10097) | 按循环步分解训练样例对预测的影响；避免只给最终输出一个归因值。 |
| Two-Scale Latent Dynamics；Two-Scale-Dynamics | [Two-Scale Latent Dynamics for Recurrent-Depth Transformers](https://arxiv.org/abs/2509.23314) | 循环轨迹呈“块内小精炼 + 块间大漂移”两尺度结构 |
| When Do Stored Facts Become Available?；Fact-Availability | [When do stored facts become available in looped transformers?](https://arxiv.org/abs/2611.28808) | 按深度度量可读信息比特，研究循环如何让知识在推理中可用 |

### F11 · 微型递归推理器

<a id="family-F11"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| BDH-CQ | [BDH-CQ: In-Context Learning with Recurrent Latent Reasoning](https://arxiv.org/abs/2608.09888) | 基于 Dragon Hatchling 的推理模型；示例写入上下文记忆，随后在潜空间迭代解决查询。 |
| Classical Energies vs Looped Models；Classical-Energies | [Classical Energies Learn to Reason 1,000x Faster than Looped Models](https://arxiv.org/abs/2611.17309) | 能量下降求解器在 Sudoku/Maze 上比循环模型训练快约 1000× |
| Denoising Recursion Models；Denoising-Recursion | [One Step Forward and K Steps Back: Better Reasoning with Denoising Recursion Models](https://arxiv.org/abs/2604.18839) | 多步去噪式递归：一步前进 K 步回退 |
| Flow Reasoning Models | [Flow Reasoning Models: Turning Flows Into Efficient Recurrent Reasoners](https://arxiv.org/abs/2606.29150) | 把流映射转为可复用的迭代推理器，以多次变换换取有效深度。 |
| G-RRM / SE-RRM | [G-RRM: Guiding Symbolic Solvers with Recurrent Reasoning Models](https://arxiv.org/abs/2607.02491) | 以递归神经推理器引导符号求解；研究对符号重命名等变的实现。 |
| GAR | [Resample the Answer: Where to Spend Test-Time Compute in Recursive Reasoning](https://arxiv.org/abs/2610.16427) | 对尚未解决的题重新采样候选答案，以停机门决定是否再花计算。 |
| HRM | [Hierarchical Reasoning Model](https://arxiv.org/abs/2506.21734) | 高频（低层）与低频（高层）两个递归模块分层迭代 |
| HRM: Perspectives & Misconceptions；HRM-Perspectives | [Hierarchical Reasoning Models: Perspectives and Misconceptions](https://arxiv.org/abs/2510.00355) | 对 HRM 设计与结论的批判性分析 |
| Latent Recurrent Thoughts | [Latent Recurrent Thoughts: Recurrent Refinement of Proposed Latents for Reasoning with Frozen LLMs](https://arxiv.org/abs/2609.01117) | 用冻结的语言模型递归精炼候选潜表示。 |
| Looped-Flows | [Thinking with Looped Flows](https://arxiv.org/abs/2609.11801) | 以循环流模型研究迭代推理与生成分布。 |
| Mimir | [Mimir: A Sub-2B Hierarchical Reasoning Model Trained on Permissible Data Punches Above Its Weight Class](https://arxiv.org/abs/2608.13517) | 基于 HRM-Text 的 1.78B 递归深度语言模型，L/H 双栈交错递归 |
| Nested shared-operator recursion | [Nested Shared-Operator Recursion on ARC-AGI-1: An Empirical Study of HRM, TRM and URM](https://arxiv.org/abs/2610.26666) | 在共享算子的嵌套结构下对照 HRM、TRM、URM，而不是增加更多独立参数。 |
| Policy-Improvement | [Latent Reasoning in TRMs is Secretly a Policy Improvement Operator](https://arxiv.org/abs/2511.16886) | 从策略改进的角度分析 TRM 的潜在多轮更新，并非另一款 TRM 模型。 |
| Reasoning-or-Guessing | [Are Your Reasoning Models Reasoning or Guessing? A Mechanistic Analysis of Hierarchical Reasoning Models](https://arxiv.org/abs/2601.10679) | 通过机制分析区分 HRM 是否在执行推理，而非仅由最终准确率反推。 |
| RELAGRAM | [RELAGRAM: Recursive Latent Graph Model for the Capacitated Vehicle Routing Problem](https://arxiv.org/abs/2610.15106) | 用递归潜图模型估计带容量约束的车辆路径问题。 |
| Slots-Transitions-Loops | [Slots, Transitions, Loops: Learning Composable World Models for ARC](https://arxiv.org/abs/2606.12316) | 把世界状态分槽，用可组合的转移和循环去解释 ARC 网格中的变化。 |
| Tiny Recursive Message Passing | [Tiny Recursive Message Passing](https://arxiv.org/abs/2610.18649) | 在按图结构传递消息的网络上使用递归训练，比较结构先验与迭代求解的效应。 |
| Tiny Recursive Models for Combinatorial Optimization | [Compute Time Scaling with Recursive Models for Combinatorial Optimization](https://arxiv.org/abs/2609.34585) | 组合优化时可分别增加单条轨迹的递归深度、并行采样的候选数量；两种计算预算作用不同。 |
| Tiny Recursive Policy | [Tiny Recursive Policy: Recursive Latent Refinement for Visuomotor Control](https://arxiv.org/abs/2610.33288) | 在视觉运动控制的策略内部递归细化潜动作。 |
| TraceViT | [TraceViT: Grounded Trace Supervision for Visual Abstract Reasoning](https://arxiv.org/abs/2607.29586) | 以可定位的推理轨迹监督视觉抽象推理，而非仅看最终答案。 |
| TRM | [Less is More: Recursive Reasoning with Tiny Networks](https://arxiv.org/abs/2510.04871) | 单个 2 层 7M 网络递归精炼“答案+潜变量”，比 HRM 更简单 |
| VARC | [Pretraining and Test-Time Training Budgets Matter for ARC: A Controlled Study of VARC and TRM](https://arxiv.org/abs/2610.13660) | 在匹配的预训练与测试时训练预算下，将视觉式 ARC 基线与 TRM 比较。 |

### F12 · 跨模态与应用

<a id="family-F12"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| Block-Recurrent-ViT | [Block-Recurrent Dynamics in Vision Transformers](https://arxiv.org/abs/2512.19941) | 研究视觉 Transformer 的块级重复以及表征随深度的变化。 |
| bViT | [Training Crossroads for Recurrent Vision Transformers: Recurrence, Neural ODEs, and Deep Supervision](https://arxiv.org/abs/2608.04879) | 在单块视觉 Transformer 上对比递归训练、神经 ODE 和深监督路线。 |
| CDS | [Chain Dimension Scaling: Communication-Efficient Loop-Style Scaling for Industrial Short-Video Ranking](https://arxiv.org/abs/2610.16415) | 沿链维度复用计算，研究工业短视频排序中的扩展与通信成本。 |
| Depth-Conditioned-ASR | [Test-Time Compute Scaling for ASR with Depth-Conditioned Looped Transformers](https://arxiv.org/abs/2606.04678) | 语音识别器显式以深度为条件，使同模型能在测试时追加计算。 |
| Depth-Linked Residual Tokens；Depth-Linked-Tokens | [Depth-Linked Residual Tokens for Multimodal Retrieval and Generation](https://arxiv.org/abs/2611.26752) | 把循环迭代与可并行的寄存器 token 结合，用于多模态检索与生成 |
| Distill to Loop；Distill-to-Loop | [Distill to Loop: Turning Pretrained Diffusion Transformers into Looped Models with Adjustable Depth](https://arxiv.org/abs/2611.31977) | 把预训练 DiT 蒸馏为深度可调的循环模型 |
| dLoop | [dLoop: Looped Diffusion Language Models via Recurrent Latent Refinement](https://arxiv.org/abs/2611.26275) | 循环扩散语言模型：在提交前循环精炼潜表示 |
| DyLoMo-DiT | [DyLoMo-DiT: Dynamic Looped Mixture-of-Experts Diffusion Transformers](https://arxiv.org/abs/2611.30844) | 动态循环 MoE 扩散 Transformer |
| Déjà View；Deja-View | [Déjà View: Looping Transformers for Multi-View 3D Reconstruction](https://arxiv.org/abs/2605.30215) | 多视图 3D 重建中循环同一块 |
| Eco-RNA | [Scaling RNA Foundation Models through Iterative Refinement](https://arxiv.org/abs/2610.13106) | 可调推理深度的 RNA 基础模型（迭代精炼） |
| ELT（视觉生成） | [ELT: Elastic Looped Transformers for Visual Generation](https://arxiv.org/abs/2604.09168) | 弹性循环 Transformer 做图像/视频生成 |
| FlowTSFM | [FlowTSFM: Turning Encoder Depth into Quantile Transport](https://arxiv.org/abs/2609.13640) | 用编码器深度表示分位数的传输过程，应用于时间序列预测。 |
| HistoLoop | [HistoLoop: Iterative Contextual Inference with a Looped Transformer for Histology-Based Spatial Gene Expression Prediction](https://arxiv.org/abs/2610.28339) | 在组织切片图像上迭代整合空间上下文，用于空间表达预测。 |
| LAST | [LAST: Looped Audio Spectrogram Transformer](https://arxiv.org/abs/2610.01926) | 循环音频频谱 Transformer，在频谱表示上复用网络。 |
| LatentMT | [LatentMT: Machine Translation with Latent Reasoning](https://arxiv.org/abs/2607.18618) | 在生成目标译文之前，以隐表示而非额外文本承载翻译推理。 |
| LiFT | [LiFT: Loop Flow Transformers](https://arxiv.org/abs/2610.05538) | 循环流 Transformer，复用变换来实现流模型中的生成步骤。 |
| Loop4D | [Loop4D: Embodied World Modeling with 4D VAEs and Looped Diffusion Transformers](https://arxiv.org/abs/2611.34199) | 4D VAE + 双流循环扩散 Transformer 的具身世界模型 |
| LoopDVR | [LoopDVR: Looped Transformer for Efficient Dense Visual Recognition](https://arxiv.org/abs/2611.32067) | 循环 Transformer 用于高效稠密视觉识别 |
| Looped Diffusion Transformer；Looped-DiT | [Looped Diffusion Transformer](https://arxiv.org/abs/2609.40305) | 循环 DiT 做文生图 |
| Looped LMs for Tool Calling | [Looped Language Models Improve Compositional Tool Calling](https://arxiv.org/abs/2608.18171) | 研究循环 LM 的组合式工具调用 |
| Looped World Models (LoopWM)；LoopWM | [Looped World Models](https://arxiv.org/abs/2606.18208) | 首个循环世界模型：参数共享块迭代精炼环境潜状态，自适应深度匹配每步预测复杂度 |
| LoopFit | [LoopFit: Retrofitting Pretrained Diffusion Transformers with Recurrent Refinement](https://arxiv.org/abs/2611.32175) | 把预训练 DiT 改造为带递归精炼的循环模型 |
| LoopGR | [LoopGR: Parameter-Efficient Scaling for Generative Recommendation via Recurrent Depth](https://arxiv.org/abs/2610.34157) | 用生成式推荐器的重复深度增加计算，而不等比例增加参数。 |
| LoopICL | [LoopICL: Looping a single transformer block to solve tabular tasks](https://arxiv.org/abs/2609.36108) | 重复调用单个 Transformer 块，在上下文中学习表格任务。 |
| LoopMR | [One Block Is Enough: LoopMR for Accelerated MRI Reconstruction](https://arxiv.org/abs/2611.14947) | 单个共享块实现加速 MRI 重建 |
| LoopREG | [LoopREG: Representation Supervision Enables Test-Time Recurrent Depth in Diffusion Transformers](https://arxiv.org/abs/2610.17877) | 用表示监督使扩散 Transformer 在测试时能利用更深的递归。 |
| LoopTrack | [LoopTrack: A Simple Baseline for Parameter-Efficient Transformer Tracking](https://arxiv.org/abs/2609.33306) | 在目标跟踪器中用循环深度减少独立 Transformer 参数。 |
| LoopVAE | [LoopVAE: Recurrent Depth Across Scales for Visual Tokenization](https://arxiv.org/abs/2609.11516) | 在多尺度视觉分词器中复用深度，学习视觉潜编码。 |
| LoopViT | [LoopViT: Scaling Visual ARC with Looped Transformers](https://arxiv.org/abs/2602.02156) | 循环 ViT 解视觉 ARC |
| RD-ViT / RDT | [RD-ViT: Recurrent-Depth Vision Transformer for Semantic Segmentation with Reduced Data Dependence Extending the Recurrent-Depth Transformer Architecture to Dense Prediction](https://arxiv.org/abs/2605.03999) | 把递归深度用于视觉语义分割等稠密预测；输出不只是一个类别标签。 |
| recAMPLIFY | [recAMPLIFY: Large-Scale Pretraining of Recursive Protein Language Models](https://arxiv.org/abs/2610.26747) | 递归蛋白质语言模型的大规模预训练 |
| RecRec（潜在兴趣） | [RecRec: Latent Interests Recursive Reasoning for Sequential Recommendation](https://arxiv.org/abs/2607.12945) | 在用户兴趣的潜在表示上递归推理，再进行序列推荐。 |
| RecRec（递归精炼） | [RecRec: Recursive Refinement for Sequential Recommendation](https://arxiv.org/abs/2607.10541) | 以重复的精炼步骤做序列推荐；与下一篇同名工作是不同书目。 |
| Recurrent-Depth VLA；RD-VLA | [Recurrent-Depth VLA: Implicit Test-Time Compute Scaling of Vision-Language-Action Models via Latent Iterative Reasoning](https://arxiv.org/abs/2602.07845) | VLA 的潜在迭代动作推理，测试时按需增加迭代 |
| Recursive CLIP | [Recursive CLIP: Vision-Language Distillation with Looped Transformer Blocks](https://arxiv.org/abs/2610.34563) | 重复视觉/语言 Transformer 块，通过视觉语言蒸馏保持对齐。 |
| REIMU | [REIMU: Efficient Heterogeneous Hierarchical Reasoning for SSL-Based Speech Deepfake Detection](https://arxiv.org/abs/2608.00857) | 在自监督语音特征上对照异构层次递归与普通模型，用于深伪检测；保留研究名称。 |
| ReLoop-UME | [ReLoop-UME: Recurrent Depth with Learnable Retrieval Registers for Universal Multimodal Embedding](https://arxiv.org/abs/2607.28751) | 在递归深度间引入可学习的检索寄存器，训练统一的多模态嵌入。 |
| Reusing Layers for Multimodal Embeddings；Multimodal-Reuse | [When Does Reusing Layers Help Multimodal Embeddings?](https://arxiv.org/abs/2611.19827) | 何时重复运行同一层能提升多模态嵌入 |
| reViT | [One Block, Multiple Depths: Recurrent Vision Transformers with Depth-Programmed Experts](https://arxiv.org/abs/2610.12448) | 将每一深度的前馈变换表示为少量共享专家的组合。 |
| Soft Mixture-of-Recursions | [Soft Mixture-of-Recursions: Going Deeper with Recursive Vision Transformers](https://arxiv.org/abs/2607.00774) | 以软分配将不同递归深度用于视觉 token。 |
| Solv3R | [Solv3R: 3D Looped Transformer as a Multi-view Solver](https://arxiv.org/abs/2611.02857) | 以三维循环 Transformer 反复细化多视角视觉解。 |
| TAFFY | [TAFFY: A Task-Adaptive Tabular Foundation Model with In-Context Diversity](https://arxiv.org/abs/2610.07559) | 表格基础模型，按任务调整上下文整合；取论文名，不按字母倒推。 |
| Where to Approximate (Déjà View 加速)；Where-to-Approximate | [Where to Approximate: Understanding and Accelerating Looped Multi-View Reconstruction](https://arxiv.org/abs/2611.33948) | 分析循环多视图重建中近似误差的传播并据此加速 |

### F13 · 综述与相关潜在推理

<a id="family-F13"></a>

| 简称 / 检索别名 | 论文英文题名（原文链接） | 中文释义 |
|---|---|---|
| A Survey on Latent Reasoning；Latent-Reasoning-Survey | [A Survey on Latent Reasoning](https://arxiv.org/abs/2507.06203) | 潜在推理综述，覆盖垂直递归（循环/UT）与水平递归等 |
| AbbIE | [AbbIE: Autoregressive Block-Based Iterative Encoder for Efficient Sequence Modeling](https://arxiv.org/abs/2507.08567) | 自回归的块式迭代编码器；按块重复更新序列表示。 |
| Closed-Loop Transformer | [Closed-Loop Transformers: Autoregressive Modeling as Iterative Latent Equilibrium](https://arxiv.org/abs/2511.21882) | 用迭代求潜在平衡的方式组织自回归建模。 |
| Coconut | [Training Large Language Models to Reason in a Continuous Latent Space](https://arxiv.org/abs/2412.06769) | 把最后隐状态作为“连续思维”回填为下一步输入，在潜空间推理 |
| Compressed-CoT | [Compressed Chain of Thought: Efficient Reasoning Through Dense Representations](https://arxiv.org/abs/2412.13171) | 将多步思维链压入稠密表示，研究推理质量与表示长度的折衷。 |
| Dual-Loop Transformers (Markovian)；Dual-Loop-Markov | [Specialized Large Language Models for Markovian Reasoning: Structural Cache Compression, Transition Pretraining, and Dual-Loop Transformers](https://arxiv.org/abs/2611.28285) | 面向一阶马尔可夫推理的结构化缓存压缩与双循环 Transformer |
| Encode-Think-Decode | [Encode, Think, Decode: Scaling test-time reasoning with recursive latent thoughts](https://arxiv.org/abs/2510.07358) | 把编码、递归潜在思考和最终解码拆开，以潜在步数调节测试计算。 |
| Hidden Decoding (WeLM-HD)；Hidden-Decoding | [Hidden Decoding at Scale: Latent Computation Scaling for Large Language Models](https://arxiv.org/abs/2607.08186) | 沿序列长度方向扩展潜在计算（对照路线） |
| INTACT | [INTACT: Inducing Latent Reasoning on a Frozen Backbone](https://arxiv.org/abs/2610.19568) | 训练编码器把书写的中间步骤压成潜前缀，让冻结主干继续生成文字。 |
| J-CoT / J-space | [J-CoT: Chain-of-Thought in J-Space](https://arxiv.org/abs/2607.21981) | 在与词表索引对应的隐坐标系中执行递归思维链。 |
| Mixture-of-Depths | [Mixture-of-Depths: Dynamically allocating compute in transformer-based language models](https://arxiv.org/abs/2404.02258) | 按 token 路由跳过层 |
| Pause Tokens；Pause-Tokens | [Think before you speak: Training Language Models With Pause Tokens](https://arxiv.org/abs/2310.02226) | 插入暂停 token 换取额外计算 |
| PonderLM | [PonderLM: Pretraining Language Models to Ponder in Continuous Space](https://arxiv.org/abs/2505.20674) | 预训练阶段便让模型在连续空间反复思考，而非只在推理时加长文本。 |
| Think-Aloud | [Learning When to Think Aloud in Latent Reasoning](https://arxiv.org/abs/2611.06108) | 学习何时在隐空间继续推理，何时切换为显式语言。 |
