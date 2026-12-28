# 循环深度的六条技术路线

[English](routes.en.md) · [技术导读](guide.zh.md)

所有动态流程图均为原创示意，每条路径只追踪一部代表作；其他案例用来说明类比在何处失效。日期取所列预印本或公开发布事件。

<a id="route-a"></a>

## A · 共享层能做什么

同一层重复执行，能学会或算出什么？

**归类线索:** 看对照是否为共享层与独立层、是否构造了算法，或是否测试更长输入。研究对象是共享规则本身。

**代表路径: Universal Transformer.** [播放流程图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/A)

1. **编码位置** — 同时表示序列各位置。深度是迭代编号，并非新增 token。
2. **全局注意** — 每个位置读取可见位置的当前状态，位置与步数信号区分“在哪”和“第几轮”。
3. **共享变换** — 用与上一轮相同的变换参数更新所有活跃状态。
4. **读出结果** — 用尽指定预算后读出表征；ACT 变体还允许各位置在不同深度完成。

**反馈边:** 更新后的状态 → 再次注意.

UT 学习迭代规则，可编程计算机的存在性证明则把规则写入权重。两者的区别是能否学会，而非能否表示。

### Universal Transformer

2018-07 · ICLR 2019 · [arxiv.org](https://arxiv.org/abs/1807.03819) · [openreview.net](https://openreview.net/forum?id=HyzdRiR9Y7) · [github.com](https://github.com/tensorflow/tensor2tensor)

各位置先通过注意力读取全序列，再对更新后的状态重复同一个变换。深度信号区分轮次；可选 ACT 允许不同位置分别停止。

**证据边界:** 一轮内各位置可并行，不代表前后依赖的轮次也可并行。

### Recurrent stacking

2018-07 · AAAI 2019 · [arxiv.org](https://arxiv.org/abs/1807.05353) · [ojs.aaai.org](https://ojs.aaai.org/index.php/AAAI/article/view/4590)

机器翻译实验用一层执行六次代替六个独立层，检验的是缩小权重存储后翻译质量能保留多少。

**证据边界:** 训练和推理均使用固定轮数，不等于测试时可任意加深。

### ALBERT

2019-09 · ICLR 2020 · [arxiv.org](https://arxiv.org/abs/1909.11942)

跨层共享减少编码器参数；词嵌入分解节省的是另一部分参数。

**证据边界:** 这是压缩基线，并未证明给训练好的编码器增加轮数会提升性能。

### Programmable computers

2023-01 · ICML 2023 · [arxiv.org](https://arxiv.org/abs/2301.13196) · [proceedings.mlr.press](https://proceedings.mlr.press/v202/giannou23a.html)

构造权重实现指令解释器，输入编码内存与指令；同一小型机器可通过运行更多步执行更长的程序。

**证据边界:** 存在性构造并不证明梯度下降能从自然文本中学出这样的解释器。

### Learning algorithms in context

2023-11 · ICLR 2024 · [arxiv.org](https://arxiv.org/abs/2311.12424)

在上下文数据拟合任务上，作者用不到十分之一的参数获得了与非共享模型相近的表现；迭代估计与重复更新相契合。

**证据边界:** 受控回归任务的参数量不能换算成总算力或开放域语言能力。

### Length generalization

2024-09 · ICLR 2025 · [arxiv.org](https://arxiv.org/abs/2409.15647)

在具有已知迭代解的任务上学习可重复步骤。对更长输入多执行几轮，而不必学习更多层。

**证据边界:** 输入长度外推、推理深度外推和通用推理能力是三个不同命题。

### Timestep encoding

2024-10 · ICML 2025 · [arxiv.org](https://arxiv.org/abs/2410.01405) · [proceedings.mlr.press](https://proceedings.mlr.press/v267/xu25x.html)

逼近分析引出依赖轮次的缩放：告知当前步数后，同一组权重也能呈现不同作用。

**证据边界:** 逼近速率刻画函数表示能力，并不保证训练好的检查点一定有效。

### Depth Is Not Enough

2026-12-08 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.12889v1)

在从前缀扫描到算术树的 DAG 组合阶梯上，循环 Transformer 仅在操作数相对偏移固定时外推，位置变化即失效；把注意力约束到真实操作数位置可修复外推，单纯增加轮数无效。

**证据边界:** 评测对象为可控合成算法阶梯（含 3.5B 预训练循环模型），精准定位句法推断瓶颈，但不能直接外推为自然语言全任务结论。

### Depth Without Composition

2026-12-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.17704v1)

在 Ouro-1.4B/2.6B 与 Huginn-3.5B 的 52,827 条真实事实验证中，加轮提高单跳准确率但未能缩小隐式两跳组合鸿沟：因果干预表明每轮都从提示词重算，未复用上一轮形成的桥接实体状态。

**证据边界:** 刻画的是现有预训练配方（Ouro、Huginn）与合成微调的缺陷，并不证明在显式鼓励跨轮状态接力的新目标下仍无法学会两跳组合。

### Cover-Text Latent CoT

2026-12-19 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.32448v1)

给 Dory-4B 采用首轮输入注入与末轮 KV 记忆后，模型可在无关英文掩护文本下求解 10–40 步顺序算术（44–45%，无文本 0%）且 J-lens 恢复 99–100% 中间值；同配方下逐轮 KV 无法学会。

**证据边界:** 测的是显式训练压力下学会静默隐式推理的难易度，不能直接断言常规开源权重已自发隐藏思维链。

### LoopedWSP

2026-12-24 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.41432v1) · [github.com](https://github.com/mbzuai-oryx/LoopedWSP)

由 LLM 直接将单步确定性算法写入 20K 权重循环 Transformer 块：Maze-Hard 达 100%（梯度下降即使 16 倍宽仍 0%），可外推至 10 万×10 万迷宫，九项算法基准均 100% 通过。

**证据边界:** 属于已知确定性算法的权重空间编译构造，并非证明 SGD 能在自然文本上自动学出同类算法权重。

---

<a id="route-b"></a>

## B · 训练循环模型

怎样以重复执行的层块为核心来设计和训练模型？

**归类线索:** 看循环块放在哪、状态怎样初始化，或怎样大规模训练。若工作以非循环检查点为起点，重点是如何改造，则读 D。

**代表路径: Huginn-0125.** [播放流程图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/B)

1. **前段编码** — 前段只编码一次，所得条件信号供循环核多次使用。
2. **注入输入** — 将条件信号与当前循环状态结合，而非用上次估计覆盖提示词。
3. **共享核心** — 同一个块生成下一状态；训练中采样展开长度，使循环核经历多种预算。
4. **尾段与读出** — 达到选定深度后，独立尾段将状态映为下一 token 的 logits，中途无需输出词。

**反馈边:** 状态与原始条件 → 下一轮.

Huginn 重复整块（ABAB），Loopie 连续重复每层（AABB）。非线性层的执行顺序不同，即使深度相同也不是同一函数。

### Sparse UT

2023-10 · EMNLP 2023 · [arxiv.org](https://arxiv.org/abs/2310.07096) · [aclanthology.org](https://aclanthology.org/2023.emnlp-main.12/)

稀疏专家为共享变换提供更大存储容量，而每轮不必激活全部专家。

**证据边界:** 选择专家与选择执行轮数是两种不同的路由。

### MoEUT

2024-05 · NeurIPS 2024 · [arxiv.org](https://arxiv.org/abs/2405.16039) · [proceedings.nips.cc](https://proceedings.nips.cc/paper_files/paper/2024/file/321387ba926b8e58d3591c0aeb52ffc2-Paper-Conference.pdf)

成组重复专家层，配合专门的注意力和归一化。专家池增大不必让每个 token 的计算路径同比增长。

**证据边界:** 成组共享、稀疏路由和归一化同时改变，不能把效果全归因于共享。

### Huginn-0125

2025-02 · arXiv · [arxiv.org](https://arxiv.org/abs/2502.05171v2) · [github.com](https://github.com/seal-rg/recurrent-pretraining) · [huggingface.co](https://huggingface.co/tomg-group-umd/huginn-0125)

前段编码提示词，循环核在更新状态时反复读取该条件信号。训练时采样深度，使同一个 3.5B 检查点可在推理时选择不同预算。

**证据边界:** 表 1 固定检查点；表 4 另有仅训练 0.18T token 的基线，不能与 0.8T 的结果当作等数据比较。

### Loopie

2026-07 · arXiv · [arxiv.org](https://arxiv.org/abs/2607.16051v3) · [huggingface.co](https://huggingface.co/zitian-gao/Loopie-20B-A2B-preview)

每个 MoE 层连续执行两次再向下传递。把节省的内存用于更大的微批与更宽的模型，同时实测匹配优化器单步耗时。

**证据边界:** 选中配置的理论块计算量代理为 1.42 倍（表 1）。等训练耗时不是等 FLOPs，也不是等服务延迟。

### SMELT

2026-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2609.01343v3)

重复中间一半层两次；重配 MoE 对照组，尽量匹配每 token FLOPs、非嵌入参数及 KV，再分别拟合损失与训练算力的关系。

**证据边界:** 6.8%–18.0% 的训练 FLOPs 节省来自拟合的计算最优前沿，不是实测推理加速。

### SenseNova-Loop Preview

2026-10-31 · Release · [github.com](https://github.com/OpenSenseNova/SenseNova-Loop) · [huggingface.co](https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview)

预览版先于十一月正式版公开了权重与循环式多模态解码器。

**证据边界:** 预览与正式版是同一系列的两个事件，不能混用评测值。

### ARLoop

2026-11-03 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.05234) · [huggingface.co](https://huggingface.co/osunlp/ARLoop-1.2B)

每层在深度方向上读取近期残差状态。局部窗口有时优于完整历史；1.2B 模型在 0.5T token 上按三轮预训练。

**证据边界:** 深度注意力与序列位置注意力不同；跨检查点比较同时改变了多个变量。

### SenseNova-Loop-9B

2026-11-17 · Release · [github.com](https://github.com/OpenSenseNova/SenseNova-Loop) · [huggingface.co](https://huggingface.co/sensenova/SenseNova-Loop-9B) · [huggingface.co · config](https://huggingface.co/sensenova/SenseNova-Loop-9B/blob/main/config.json)

32 个独立层中的 24 个中间层执行两遍。两条残差流通过流形约束超连接交换信息，合计执行 56 层次。

**证据边界:** 公开配置 4 + 24×2 + 4 解释有效深度，不能由此推断一个非共享 56 层模型的速度或参数量。

### Shallow Training, Deep Gains

2026-12-02 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.03067v1)

在 Looped-DiT、Ouro、Dory、Huginn、SenseNova-Loop 与 LoopVL 六类模型上，等训练时长预算下浅层奖励微调优于全深度训练，且收益可经共享权重外推至更深推理轮次。

**证据边界:** 前提是浅层输出仍能提供有效奖励信号；若浅层轨迹完全退化，浅层微调将失去抓手。

### MiMiMo

2026-12-08 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.13385v1)

首次 700B MoE 受控循环研究（708.9B HySparse2）：重复 Self-Decoder L2–L23 且仅绑定 384 路由专家（+0.74% 参数），三项 Agent 基准追平 +38% 深度升级，多轮重复数据验证 Loss 降 11%，生成 Token 少 11%–36%。

**证据边界:** 相对 Vanilla 为等训练 Token 对比（69 vs 47 层次执行）；固定 T=2；未披露真实推理时延与首遍全局 KV 显存开销。

### SelfLoop-RL

2026-12-17 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.28220v1) · [github.com](https://github.com/shibing624/selfloop-rl) · [huggingface.co](https://huggingface.co/shibing624/SelfLoop-Qwen4-35B-A3B)

在 Ouro-1.4B/2.6B 与冻结底座 Qwen4-35B-A3B 循环适配器上拆解长度奖励 RL：MATH-500 4K 预算中 110 题驱动 +18.64 pp 提分，另 390 题贡献 72% 节省 token。

**证据边界:** 在 16K 长预算下 Ouro-2.6B 省 31.7% token 但反降 1.8 分，证明短预算提分未必能延续至大预算。

### LoopTitan

2026-11-25 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.34821v1) · [github.com](https://github.com/datamllab/LoopTitan)

通过严格非循环 MoE 对照（开源 17 个检查点）证明等预算循环 MoE 预训练增益主要来自“少专家换深层”的网络形状与 AdamW 下的残差缩放效应；切换 Muon 后不循环的 LoopTitan-Base 即可追平最强循环配方。

**证据边界:** 检验的是等预算预训练期参数重访本身，并不否定多轮重复数据后训练自正则化（MiMiMo）或推理期弹性深度。

### Marlin

2026-12-23 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.39723v1)

免参数循环 KV 记忆经可微软解码将轮末隐状态投回输入嵌入流形并写入虚拟前缀 KV 槽位，使四款开源循环模型的未见零泄漏两跳准确率由 0.0% 跃升至 95.5–99.6%（H100 较 24-token CoT 快 6.3–7.0 倍）。

**证据边界:** 需要短暂后适配微调，且作者明确列出了在 GSM8K、CRUXEval、低资源希腊语及未掩码维基替换上的边界。

---

<a id="route-c"></a>

## C · 决定循环几轮

哪些请求或 token 值得再算一轮，由谁决定？

**归类线索:** 看有没有停止规则、按 token 的路由或外部指定预算的机制。只测试几种固定深度，不等于学会了分配预算。

**代表路径: Mixture-of-Recursions.** [播放流程图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/C)

1. **活跃位置** — 从活跃 token 状态开始，把深度作为按位置分配的资源。
2. **选择位置** — 轻量路由器为各位置的下一轮打分，再按策略筛选保留位置。
3. **子集迭代** — 只对选中 token 执行共享层栈；可读取哪些历史由缓存策略决定。
4. **汇合出口** — 保留已完成位置的出口状态，再汇合计算预测；同一批内深度可以不同。

**反馈边:** 仍活跃的 token → 再次路由.

ACT 学停机概率，MoR 筛选 token，LoopFormer 接收外部预算。比较时要报告平均及尾部深度，并实测批处理延迟。

### Adaptive Computation Time

2016-03 · arXiv · RNN · [arxiv.org](https://arxiv.org/abs/1603.08983)

停机单元累加概率，让一次输入更新可以占用多个内部计算步。

**证据边界:** 这是循环神经网络的前身工作，并非 Transformer 模型。

### Mixture-of-Recursions

2025-07 · NeurIPS 2025 · [arxiv.org](https://arxiv.org/abs/2507.10524) · [proceedings.neurips.cc](https://proceedings.neurips.cc/paper_files/paper/2025/file/8b08bbf8b420faa6eeb4020720582ec7-Paper-Conference.pdf) · [github.com](https://github.com/raymin0223/mixture_of_recursions)

路由器选择哪些 token 再次经过共享栈。只为活跃 token 计算注意力和保留相应缓存，同时改变路径与成本。

**证据边界:** 表 3 的少样本平均准确率 43.1 对 42.3 对应 16.5×10¹⁸ 训练 FLOPs。仅凭 token 稀疏度不能断言设备提速。

### Ouro

2025-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2510.25741) · [huggingface.co](https://huggingface.co/ByteDance/Ouro-2.6B) · [ouro-llm.github.io](https://ouro-llm.github.io/)

以熵正则化的深度分配目标训练循环语言模型，数据量达 7.7T token，使中间出口也具有预测价值。

**证据边界:** 更善于处理给定知识，不意味着能记住与更大模型同样多的独立事实。

### LoopFormer

2026-02 · ICLR 2026 · [arxiv.org](https://arxiv.org/abs/2602.11451)

用时间和步长调节共享变换，并通过捷径一致性损失对齐长短两条轨迹。

**证据边界:** 调用者指定预算不等于模型为每个 token 自主决定停止。

### Direct Mixture Optimization

2026-12-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.14712v1)

将各深度退出概率与预测分布视为有限混合模型，直接最小化混合负对数似然以替代期望交叉熵，同时改善语言建模质量、自适应深度分配与退出深度 KV 复用保真度。

**证据边界:** 目前仅在 80M WikiText-103 与 135M FineWeb-Edu 模型上验证，十亿级以上预训练稳定性与服务延迟尚待检验。

---

<a id="route-d"></a>

## D · 给已有模型加循环

原本没有循环的检查点，怎样让它的层再工作一次？

**归类线索:** 先看起始权重。冻结后包装、训练适配器、继续训练都属于改造已有模型，但所需训练成本不同。

**代表路径: Training-free loops.** [播放流程图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/D)

1. **冻结前段** — 按原模型执行至选定中间窗口，不修改已训练权重。
2. **计算残差** — 计算冻结块的输出，再减去输入，分离出残差位移。
3. **缩短子步** — 仅沿该位移走一小步后重新计算。这里演示阻尼欧拉，不代表论文中的所有求解器。
4. **原始后段** — 将细化状态交还原后段，检查其分布是否仍符合后段预期。

**反馈边:** 新状态 → 重算残差位移.

免训练阻尼以较小步长近似原残差变换；GLM-5.4 等继续训练路线则让模型学会使用新路径。

### Relaxed recursion

2024-10 · ICLR 2025 · [arxiv.org](https://arxiv.org/abs/2410.20672)

用非共享检查点初始化共享层，再用每个深度的小型 LoRA 修正恢复被硬共享抹去的差异。

**证据边界:** 适配器有独立参数，因此每个深度执行的完整函数不再完全相同。

### Retrofitted recurrence

2025-11 · arXiv · [arxiv.org](https://arxiv.org/abs/2511.07384) · [github.com](https://github.com/mcleish7/retrofitting-recurrence) · [huggingface.co](https://huggingface.co/collections/tomg-group-umd/retrofitting-recurrence)

从预训练权重出发，在适配过程中逐渐增加循环深度，而非一步把模型置于完整的新深度。

**证据边界:** 论文的预算比较针对数学任务，而且需要额外训练。

### Training-free loops

2026-05 · arXiv · [arxiv.org](https://arxiv.org/abs/2605.23872)

把冻结的中间块视为残差更新；用多次阻尼子步替代机械地多次走完整原步长。

**证据边界:** 表 3 中 Qwen3-4B-Instruct 的 MMLU-Pro 提升 2.64 个百分点。免训练不等于推理零成本。

### GLM-5.4

2026-11-23 · Publisher report · [z.ai](https://z.ai/blog/glm-5.4)

据智谱发布说明，在 GLM-5 上继续训练，把 28 层执行两次，搭配逐轮更新门控、稀疏索引复用，以及全局共享 KV 与本轮局部窗口。

**证据边界:** 等参数消融在 30B 模型上进行，总训练计算约多 10%；它不是旗舰模型的独立等 FLOPs 实验。

### LoopRes

2026-11-23 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.31094v3)

适配时每层读取前几轮的输出，用可训练轮次键区分相近状态，并用有限窗口避免绕过中间计算。

**证据边界:** 该方法需要训练。它与 SFT 在增加算力条件下的比较不是免训练增益。

### Looped DeepSeek-V4.1

2026-12-04 · Release · [github.com](https://github.com/jasontitus/mlx-stq-trainer) · [github.com](https://github.com/jasontitus/dsv41-loop-eval) · [huggingface.co](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) · [blog.tiltastech.com](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/)

100% 冻结 552B DeepSeek-V4.1-Flash 原权重，仅在解码器中段 L24–L35 训练 31.5M（0.0057%）开放通道循环适配器，保留 L38–39 官方 DSpark 草稿器并支持 vLLM CUDA Graph。

**证据边界:** 全精度 64k 六组对照样本量仅 n=53，细微分数差异在统计噪声内；属于低成本社区改造，非等算力预训练。

### Post-Training Hybrid Loops

2026-12-21 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.35102v1)

仅靠后训练在 9B/27B 混合架构 LLM 上训练门控双遍中段（冻结外层）：固定 1,024 思考 token 提分 +4.8/+4.7 pp；27B 在 65K 预算达 88.3%（原 86.0%）且思考 token 减半；9B 共享单份注意力 KV 保留 91% 收益。

**证据边界:** 等思考 token 对比仍会为每 token 多花一遍中段 FLOPs，且验证限于混合底座的固定两遍配置。

---

<a id="route-e"></a>

## E · 降低循环推理开销

什么计算必须等上一轮，哪些历史状态必须占用显存？

**归类线索:** 看执行顺序或注意力键值缓存（KV）策略是否改变。应看延迟、吞吐、显存或依赖关系，而不只看参数量。

**代表路径: LoopCoder-v2.** [播放流程图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/E)

1. **token 序列** — 考虑相邻因果位置。常规串行循环必须等待同一位置的中间状态。
2. **第一遍** — 共享块首轮构建上下文特征与注意力历史。
3. **错位传递** — 从较早位置跨轮传递信息，共享 KV 与门控窗口注意力为新一轮提供上下文。
4. **流水解码** — 重叠执行不同位置的工作；代价是收到的信息不来自正被细化的同一个位置。

**反馈边:** 较早序列位置 → 后续轮次.

LoopCoder 改依赖，Dory 改持久缓存内容，LoopCache 改推测调度及访存；三者都应分别测量字节数、延迟和质量。

### Parallel Loop Transformer

2025-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2510.24824)

沿序列位置错开跨轮信息传递。后续轮次可读取已经就绪的位置，而不必等待同一位置完成。

**证据边界:** 缩短串行依赖会改变可读的状态，并非完全相同计算的免费并行化。

### LoopCoder-v2

2026-06 · arXiv · [arxiv.org](https://arxiv.org/abs/2606.18023) · [huggingface.co](https://huggingface.co/Multilingual-Multimodal-NLP/LoopCoder-V2)

跨轮位置偏移与共享 KV 的门控局部注意力把同位置依赖换成流水执行。7B 代码模型各配置在 18T token 上从头训练。

**证据边界:** SWE-bench Verified 在 R=1、2、3 时为 43.0 → 64.4 → 27.6（表 2）。这是分别训练的配置，而非给同一检查点调节轮数。

### Dory1.0-4B

2026-11-02 · Technical report · [arxiv.org](https://arxiv.org/abs/2611.03998v1) · [huggingface.co](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)

弹性 nGPT 核可按请求多算几轮；历史 token 仅保留最后一轮 KV，使持久缓存规模不再随访问次数增长。

**证据边界:** 作者报告智能体评测上四轮相较一轮少生成 1.3–2.5 倍 token；输出变短不等于端到端延迟更低。

### LoopCache

2026-11-18 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.24301v1)

随中间预测的变化更新草稿，并轮换读取不同轮次的历史 KV；优化目标是长上下文验证时的访存流量。

**证据边界:** 文中加速比针对 WFD 和 LoopSpec，不是对任意非循环解码器；单步访存量也不是总缓存容量。

### Mixture-of-Loops

2026-11-25 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.34923v1) · [github.com](https://github.com/hustvl/MoLT)

MoLT-R 传递残差状态；MoLT-KV 从嵌入重新开始，并读取前一轮更早位置的 KV。消除同位置依赖改变了解码调度方式。

**证据边界:** 接近等延迟的例子测于约 113M 的 S 配置，并非数十亿参数模型的实测延迟。

### Looped CED

2026-11-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.13378v1)

在非对称因果编解码器的编码器端施加随机深度循环，使各轮无损共享末轮全局 KV。在 4×GB200 上将 552B DeepSeek-V4.1-Flash 循环 8 轮，单 token 全局 KV 降低 36.8 倍，可容纳 38 个 128K 请求。

**证据边界:** 语言建模质量消融在 90M–340M 稠密 CED 上完成；552B 实验测量的是服务显存与吞吐，而非 552B 循环预训练质量。

### TALA

2026-11-29 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.39694v2) · [github.com](https://github.com/ddshif/TALA)

Token 锚定潜在注意力在所有物理层与循环轮次间共享一份由词嵌入导出的基础潜向量，再叠加紧凑的阶段潜向量；实现 12 倍 KV 压缩，在 1.2B/100B token 等 KV 预训练中比 MLA 循环基线省 46.7% FLOPs。

**证据边界:** 需要原生预训练 TALA 潜在投影结构，属于架构级改动，不能零改造套用到现有检查点。

### LoopAhead

2026-11-29 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.40037v1) · [github.com](https://github.com/whucs21Mzy/loopahead)

免训练的前瞻引导自投机解码利用早期 bonus logits 驱动在线草稿自动机，并以块波前流水推进验证；在六款模型、五项基准的贪心解码上相对 SGLang 自回归取得 3.75–7.97 倍平均加速。

**证据边界:** 所报告加速比限定于贪心解码对比 SGLang 自回归循环基线，不直接等同于采样解码或对比非循环投机引擎。

### MixLoop

2026-12-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.15467v1)

面向异构算力预算请求的模型-系统协同服务方案：按目标总循环深度独立训练低秩适配器，配合轮级调度与深度感知显存管理，吞吐提升最高 2.36 倍且降低延迟。

**证据边界:** 加速收益针对混合深度并发负载，且依赖分深度 LoRA 适配器，而非所有预算完全共享同一组权重。

### LoopExit

2026-12-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.17080v1)

预填充在中段提前退出并共享中段 KV 与局部滑窗 w，解码期仍保留完整 R 轮；在 128K 上下文取得 1.92–1.98 倍首字延迟加速，并在 51B KDA / 69B MLA 循环 MoE 上较非循环基线提升 +2.78 / +1.33 分。

**证据边界:** 将预填充算力与常驻 KV 压缩近半，但并未消除解码阶段逐 token 的 R 轮串行依赖。

### LoopServe

2026-12-13 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.20507v1)

在 Token 层之下引入步级（Step Layer）调度、声明式循环规约与零拷贝 2D KV 翻译；将 GPU 活跃核占比提至 77–90%，同等延迟下请求承载率达 loop-sglang 的 2.0 倍、补丁版 vLLM 的 2.7 倍。

**证据边界:** 吞吐收益聚焦于自适应或异构深度并发负载（朴素 token 级批处理存在 36–76% 气泡损失）。

### SinkLoop

2026-12-16 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.26528v2) · [github.com](https://github.com/Joey-Zhang04/SinkLoop)

揭示朴素浅层预填充 KV 复用失效源于首位注意力汇（attention sink）塌缩 21 倍；固定前 4 token 全深度、Triton 核内零物化 pre-RoPE 对齐与 10% 惰性加深，削减 63–68% 前缀 KV 与预填充 FLOPs 并实现 4 倍 8K 并发。

**证据边界:** 需对各检查点预校准每头缩放平移，且相对键漂移超 0.24–0.27 时复制兼容性将失效。

### 2DSD

2026-12-24 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.35772v2) · [github.com](https://github.com/SqueezeAILab/2DSD)

沿 token 轴与循环深度轴做二维投机解码（早轮块草拟 + 重叠验证 + 末轮 KV 共享），严格保真输出分布，最高取得 9.0 倍贪心与 6.7 倍采样几何平均加速。

**证据边界:** 叠加末轮 KV 共享时需按检查点做轻量适配以维持精度。

### Good Readers, Poor Writers

2026-12-24 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.41143v1) · [github.com](https://github.com/ElementQi/looped-kv)

在冻结 Ouro 与 ARLoop 上分离 KV 读/写角色（半缓存策略 1133 读原缓存胜 4.4 分、自写反败 8.0 分），给出 vLLM 的 2R−3 精确前缀类及只读末轮复用 RTR-RO（预填充快 2.97 倍，12 轮显存 72→24 GiB）。

**证据边界:** 8K 提示词前缀复用在 8-token 短回复将服务耗时减半，但在 256-token 长输出下收敛至 1.04 倍。

---

<a id="route-f"></a>

## F · 细化图、动作或世界状态

在输出一张图、采取一次动作或推进一个模拟时间步前，多算一轮细化了什么？

**归类线索:** 看送回去细化的对象：依存图、潜在动作，还是环境状态。能接受图像但仍预测下一个 token，不因此自动归 F。

**代表路径: Looped World Models.** [播放流程图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/F)

1. **观测与动作** — 用上一潜态、可用观测嵌入及候选动作定义一次状态转移的条件。
2. **形成条件** — 前段对当前模拟时间步的条件进行编码；内循环保持该时间索引不变。
3. **细化潜态** — 重复动力学核，把状态保持、输入注入与非线性残差结合；复杂转移可能需要更多计算。
4. **推进时间** — 返回一个预测的环境潜态。外层 rollout 此时才接收下一动作，观测解码可以延后。

**反馈边:** 同一动作、同一时间 → 再次细化.

潜态收敛仍可能预测错世界。除了内循环更新是否变小，还要检验多步展开误差与下游决策。

### Graph-to-graph parsing

2020-03 · TACL 2021 · [arxiv.org](https://arxiv.org/abs/2003.13118) · [aclanthology.org](https://aclanthology.org/2021.tacl-1.8/)

根据上一棵依存树预测边，解码成新图，再交给同一预测器。反馈信号是可检查的结构。

**证据边界:** 属于相邻的输出迭代路线；并非把所有推理都留在连续隐藏状态中。

### Recurrent-depth VLA

2026-02 · arXiv · [arxiv.org](https://arxiv.org/abs/2602.07845) · [rd-vla.github.io](https://rd-vla.github.io/)

共享动作头反复更新潜在动作表示；推理时可按收敛准则提前停止，再输出连续动作。

**证据边界:** 增加迭代是在细化一次动作预测，并非让机器人多执行几个控制步。

### Looped World Models

2026-06 · Technical report · [arxiv.org](https://arxiv.org/abs/2606.18208v1) · [faceminda.com](https://faceminda.com/)

共享动力学核以观测编码、上一状态及动作为条件。内循环细化一次转移，只有外层 rollout 才推进模拟时间。

**证据边界:** 控制状态保持分量的谱性质，不等于在新环境中长程预测必然准确（第 3 节）。

### Looped-WAM

2026-11-26 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.36219v1)

将共享权重的循环 Transformer 引入机器人世界动作模型（WAM）并支持推理期自适应深度；在 LIBERO-Plus、RoboTwin 2.0 与真机操作中，循环细化减少了完成任务所需的执行步数。

**证据边界:** 自适应深度是用更高的单步内部计算换取更少的外层执行步，实测范围限于仿真与受控桌面操作。

### LoopViM

2026-12-07 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.11715v2) · [github.com](https://github.com/Inception3D/LoopViM)

将稠密视觉特征与跨轮持久的紧凑工作记忆协同迭代；在多视角 3D 重建上以 4.7 倍更低算力追平全注意力循环基线 DVLT，并在 1,000 视角实现 3–12 倍实测提速。

**证据边界:** 验证场景集中于多视角 3D 重建，记忆槽容量需在细粒度空间细节与二次注意力开销间权衡。

### ACE Music v1 Flash

2026-12-24 · Release · [arxiv.org](https://arxiv.org/abs/2612.40640v1) · [acemusic.ai](https://acemusic.ai/acemusic-v1-flash/)

首个流式文生歌循环 Transformer：1.95B 参数复用 8 个中间层执行 32 层深度（支持 1/2/3 轮弹性深度），消费级显卡/M5 Max 约 7 秒开始流式出声。

**证据边界:** 音质对照限于 WildSongBench 开源基线，流式延迟同时受流匹配声学渲染器影响。
