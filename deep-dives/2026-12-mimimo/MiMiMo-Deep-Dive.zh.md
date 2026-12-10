<p align="center"><b>简体中文</b> · <a href="MiMiMo-Deep-Dive.en.md">English</a> · <a href="../README.zh-CN.md">论文精读目录</a> · <a href="../../README.zh-CN.md">Loop Transformer Atlas 首页</a></p>

# MiMiMo 深度解析：把循环深度扩展到 700B MoE——结构正则化与深度效率的受控实证

> **论文元信息**
> - **标题**：*Scaling Looped Language Models: Regularization and Efficiency in Depth*
> - **作者与机构**：Boyi Zeng$^{1,2,*}$, Jianyu Wei$^1$, Bo Yang$^1$, Zekang Li$^1$, Shijie Cao$^1$, Zhouhan Lin$^2$, Fuli Luo$^{1,\diamond,\dagger}$（$^1$LLM-Core Xiaomi 小米大模型核心团队；$^2$上海交通大学 LUMIA Lab）
> - **版本与页数**：[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)（提交日期：2026 年 12 月 8 日；PDF 全文共 18 页，含 5 节附录与 3 张完整结果表）
> - **在 Atlas 中的定位**：主技术族 [`F04 · Looped Mixture of Experts`](../../survey/Loop_Transformer_Survey_zh_illustrated.md)（兼跨 `F03 · 规模化预训练与架构`、`F07 · 存量检查点改造`）｜阅读视角 `B · 训练循环模型` 与 `D · 改造已有检查点`
> - **配图与证据声明**：本文嵌入的 10 幅插图全部直接提取自原论文 [`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)（PDF 原始矢量/排版图，未改动任何曲线或标注），并在每张图下方注明原图编号、PDF 页码与出处（详见 [`figures/SOURCES.md`](figures/SOURCES.md)）。正文严格区分**论文原始事实**、**本文推导/补充背景**与**论文未测量的边界**。

---

## 目录导航

1. [一页核心结论与阅读指南](#sec-summary)
2. [研究背景与核心问题：为什么 700B 规模的受控循环研究一直空白？](#sec-problem)
3. [底座架构解剖：HySparse2（708.9B MoE）为何天然契合 Self-Decoder 循环？](#sec-base-arch)
4. [循环设计空间拆解：重复顺序（Layer vs Model）与共享粒度（Expert-Tied vs Upcycling）](#sec-design-space)
5. [核心机制与数学形式化：MiMiMo 展开路径、KV 桥接/复用与参数账本](#sec-mechanism)
6. [发现一：参数效率——用 1/50 的增量参数追平 38% 深度升级](#sec-param-eff)
7. [发现二：结构自正则化——为什么共享权重（而非深度本身）能抵抗多轮数据过拟合？](#sec-regularization)
8. [发现三：Token 效率——更少交互轮次、更短 Rollout、更高 Agent 通过率](#sec-token-eff)
9. [实验全景账本：三套训练范式完整数值核对（700B SFT / 24B CPT / 24B From-Scratch）](#sec-full-tables)
10. [放入 Loop Transformer Atlas 全景：与 Looped DeepSeek-V4.1、GLM-5.4、Foil、Universal YOCO 横向对比](#sec-landscape)
11. [局限性、未测项与工程实践启示](#sec-limitations)
12. [常见误读、FAQ 与术语表](#sec-faq)
13. [原论文图表索引与参考文献](#sec-references)

---

<a id="sec-summary"></a>

## 1. 一页核心结论与阅读指南

**一句话主旨**：小米 LLM-Core 团队首次在 **700B 参数级（708.9B 总参 / 24B 激活）的 MoE 旗舰架构（HySparse2）** 上完成了严格受控的 Looped Transformer 对比实验；他们发现，在预训练底座上对 Self-Decoder 的 22 层（`L2–L23`）执行第二遍前向时，**只共享路由专家、不共享注意力/路由器/归一化等轻量组件**的 **Expert-Tied Loop（专家绑定循环，命名为 MiMiMo）** 表现最佳，在**参数效率、抗重复数据过拟合（自正则化）和 Agent 轨迹 Token 效率**三个维度均产生显著收益（论文 §1，PDF 第 1–2 页）。

![图 1：MiMiMo 论文总览图（参数效率、自正则化与 Token 效率）](figures/fig1_overview.png)
> **图源与读图指南**：原论文 **Figure 1**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 1 页，源码 `figures/teaser.pdf`）。  
> - **怎么读**：(a) 对比三种等算力加深方式（Model loop / Expert-tied loop / Depth upcycling）的新增参数量、验证集与域外集（Held-out）Loss 收益以及 3 个 Agent 基准通过率；(b) 展示 87B-token SFT 过程中 Expert-tied loop 相对 Vanilla 的训练 Loss 差（橙实线，约 46B token 后反超为正）与验证 Loss 差（橙虚线，一路下探至 `-0.072`）；(c) 汇总三个基准的通过率与每条 Rollout 的相对生成 Token 数。  
> - **能推出什么**：在等训练 Token 的 700B SFT 设定下，只增加 `0.74%` 参数的 MiMiMo 在验证/域外 Loss 上击败所有模型，在 3 个 Agent 基准上持平增加 `38%` 参数的 Depth Upcycling，同时大幅缩短推理输出长度。  
> - **不能推出什么**：图 1(a)(c) 中 Vanilla 是 `47` 层执行，循环与 Upcycling 是 `69` 层执行（约 `1.5×` 层执行数），因此与 Vanilla 对比属于**等训练 Token 比较**而非等单 Token FLOPs 比较；等算力比较对象是 **Model loop / Layer loop / Expert-tied loop / Depth upcycling** 四者之间。

### 核心量化结论速查表

| 维度 | 核心发现（论文事实） | 关键数值与对照条件 | 原文证据位置 |
|---|---|---|---|
| **架构与参数效率** | 在 708.9B HySparse2 MoE 上，`L2–L23` 的 384 个路由专家占块参数的 **98%**（`265.8B`）。**Expert-tied loop（MiMiMo）** 仅复制非专家权重，新增参数为 Depth Upcycling 的 **1/50** | 新增参数：`+5.26B (+0.74%)` vs Depth Upcycling `+271.0B (+38.2%)`；87B SFT 终点验证 Loss `0.571` vs Upcycling `0.573` / Model loop `0.582` / Vanilla `0.643`；Held-out Loss `1.699` vs `1.702` / `1.710` / `1.756` | §2–§3、Fig. 1a、Fig. 5、App. A、Table E.1（PDF p. 1, 3, 6, 14, 17） |
| **执行顺序与共享粒度** | 整块重复（Cycle / Model loop）在全部三种训练范式下均优于逐层原地重复（Sequence / Layer loop）；**在预训练底座上** Expert-tied 优于全共享 Model loop，但**从头随机初始化训练时** Model loop 反超 Expert-tied | 700B SFT 67B 节点：DeepSWE `38.9%`（Model）vs `22.7%`（Layer）；87B 节点：`44.0%`（Expert-tied）vs `37.2%`（Model）。24B 从头训练重复源验证 Loss：`1.402`（Model）< `1.419`（Expert-tied） | §3、Fig. 3–4、Tables E.1–E.3（PDF p. 5, 17–18） |
| **结构自正则化** | 面对多轮重复的高质量数据（SFT 最多 8 epoch；24B CPT/From-scratch 读 6.9 遍），循环结构本身抑制记忆化：训练 Loss **更高**、验证 Loss **更低**，且重复次数越多增益越大 | 700B SFT 87B：训练 Loss 比 Vanilla **高 `0.014`**，验证 Loss **低 `0.072`（`-11%`）**；8× 重复源上，已见样本高 `+0.029`，未见样本低 `-0.089`。24B CPT 读 6.9 遍：Upcycling 专家权重漂移 `79%` 后验证 Loss 恶化至 `+0.020`（劣于 Vanilla），MiMiMo 保持 `-0.060` | §4、Fig. 1b、Fig. 6–8、App. C–D（PDF p. 7–9, 15–16） |
| **Agent Token 效率** | 在 DeepSWE、AutomationBench、内部 Feature-Request 三项长程 Agent 评测上，MiMiMo 全面提高任务通过率，同时显著减少每条 Rollout 的生成 Token 与模型请求数 | 通过率：DeepSWE `44.0%` vs `23.0%`（`+20.9 pp`）、AutomationBench `44.3%` vs `35.8%`（`+8.5 pp`）、内部基准 `49.7%` vs `40.5%`（`+9.2 pp`）；生成 Token 分别减少 **`32%` / `11%` / `36%`**；双方均解出的同题子集上分别减少 **`32%` / `14%` / `38%`** | §5、Fig. 1c、Fig. 9、App. B、Table E.1（PDF p. 1, 9, 15, 17） |

---

<a id="sec-problem"></a>

## 2. 研究背景与核心问题：为什么 700B 规模的受控循环研究一直空白？

**结论先行**：在 MiMiMo 之前，学术界对 Looped Language Models 的受控实验大多停留在数十亿至百亿参数量级（例如 Huginn 3.5B、Ouro 2.6B、SMELT / Loopie / Foil 等百亿以内 MoE），且绝大多数采用“从头预训练”设定（论文 §1，PDF 第 2 页）。当模型进入 **700B 级超大规模 MoE + 长程 Agentic 后训练** 的真实工业主战场时，有两个悬而未决的核心工程问题：

1. **怎么循环（Design）**：在拥有数百个稀疏专家（且专家占绝大部分参数）的 700B 预训练 MoE 底座上，到底应该逐层原地循环（`L2, L2, L3, L3, ...`）、整块全权重共享循环（`L2..L23, L2..L23`），还是只共享部分权重？它与直接把 `L2–L23` 复制一份独立训练的 **Depth Upcycling（深度升级）** 相比孰优孰劣？
2. **值不值得循环（Payoff & Mechanism）**：在高质量长程 Agent 轨迹极度稀缺、不得不反复多轮（4–8 epoch）训练的现实约束下，引入循环深度是否依然带来净收益？如果带来收益，这笔收益究竟来自**更深的计算图（depth）**，还是来自**权重共享本身的结构约束（weight sharing）**？在真实的仓库级软件工程和 API 工作流评测中，深度循环能否替代部分显式生成的思维链 Token？

> **背景补充（非论文原话，帮助理解产业语境）**：在 2026 年的稀疏 MoE 旗舰架构中（如 DeepSeek-V4.1、HySparse2 等），模型参数量已达 500B–700B+，单机显存与通信带宽极其宝贵；与此同时，高质量的长程软件工程/计算机操控 Agent 轨迹采集与验证成本极高，SFT 阶段多 epoch 重复训练几乎不可避免，极易引发“训练 Loss 一路下降、验证 Loss 掉头恶化”的记忆化过拟合（Hernandez et al., 2022；Muennighoff et al., 2023）。MiMiMo 正是把这两个产业痛点——**700B 参数扩容成本**与**稀缺 Agent 数据多轮过拟合**——放在同一组严格控制变量的实验里一次回答。

---

<a id="sec-base-arch"></a>

## 3. 底座架构解剖：HySparse2（708.9B MoE）为何天然契合 Self-Decoder 循环？

要理解 MiMiMo 的结构选择，必须先看清它的 700B 底座 **HySparse2**（Wei et al., 2026, `arXiv:2609.26368`；详见本论文 §2 与 Appendix A，PDF 第 3、14 页）。

### 3.1 底座关键规格表（论文 §2 & Appendix A）

| 规格项 | 700B 主实验模型（SFT） | 24B 辅助实验模型（12-Layer CPT / From-Scratch） |
|---|---|---|
| **总参数量 / 激活参数** | **708.9B** 总参（含约 `139B` 哈希 n-gram 嵌入表及小型视觉/音频编码器）；每 token 激活约 **24B** | **24.1B** 纯文本模型（不含哈希 n-gram 嵌入表）；原文未披露单 token 激活参数量 |
| **总层数 / 隐藏维 $d_{\text{model}}$** | **47 层**（`L0–L46`），$d_{\text{model}} = 4096$ | **12 层**（`L0–L11`），$d_{\text{model}} = 1408$ |
| **MLP / MoE 配置** | `L0` 为稠密 MLP；`L1–L46` 为 MoE 层：**384 个路由专家（Top-8 激活）+ 1 个常驻共享专家** | `L0` 为稠密 MLP；`L1–L11` 为 MoE 层：**512 个路由专家（Top-8 激活）** |
| **残差与词表增强** | **4 流流形约束超连接（4-stream mHC）**（Zhu et al., 2025; Xie et al., 2026）；在输入、`L11` 与 `L23` 处叠加 **hashed 2-gram / 3-gram 嵌入**（Over-Tokenized Transformer） | 同族架构，无 hashed n-gram 嵌入 |
| **Self-Decoder（前半段）** | **`L0–L23`（24 层）**：除 `L11`、`L23` 两个 **Global Attention** 层外，其余 22 层全部为 **Sliding-Window Attention（窗口 512）** | **`L0–L6`（7 层）**：仅 `L6` 为全局注意力，其余为窗口 512 滑窗注意力 |
| **Cross-Decoder（后半段）** | **`L24–L46`（23 层）**：自身隐藏态**完全不计算新 K/V**；3 个全局层（`L29, L35, L41`）通过 **KV Bridging** 读取 `L11`/`L23` 的输入生成 K/V；4 组每组 5 层稀疏层（`L24–28, L30–34, L36–40, L42–46`）通过 **KV Reuse** 直接复用下方最近全局层的 K/V 与选中 token | **`L7–L11`（5 层）**：直接从 `L6` 的输入计算其 K/V |
| **循环块范围与执行层数** | 重复 **`L2–L23`（22 层）**，总层执行数 **`47 → 69`**（`1.47×`） | 重复 **`L1–L6`（6 层）**，总层执行数 **`12 → 18`**（`1.50×`） |
| **预训练上下文 / 评测上下文** | 起点为 **256K** 预训练检查点；评测时以 **FP8 / 512K** 上下文部署 | 训练序列长度 **32K**（$2^{15}$） |

### 3.2 为什么循环落在 Self-Decoder 的 `L2–L23`（而不是 Cross-Decoder 或全模型）？

仔细对照论文 **Figure 2(a)** 与 **Figure A.1(a)**，可以看到 HySparse2 的 YOCO（You Only Cache Once）式二分结构为循环提供了极佳的解剖位置：

1. **保留 2 层浅层入口（`L0–L1`）作为 Prelude**：`L0` 是全模型唯一的稠密 MLP 层，与 `L1` 一起负责将原始 Token 嵌入与 hashed n-gram 嵌入编码为稳定的隐空间表征，只执行一遍。
2. **把循环放在 Self-Decoder（`L2–L23`），让 Cross-Decoder 只读 Pass 2**：
   - `L2–L23` 包含 20 个滑窗注意力层（窗口仅 `512`）和仅 2 个全局注意力层（`L11`、`L23`）。
   - Cross-Decoder 的全部 23 层（`L24–L46`）本身不生成全局 KV，而是像读出头一样通过 **KV Bridging** 和 **KV Reuse** 消费 Self-Decoder 的表征。让 Cross-Decoder **只读取 Pass 2 中 `L11` 与 `L23` 的输入**（而非拼接两遍），天然地把两遍迭代精炼的深度信息无痛汇聚到后半段解码器中，同时保持后半段 23 层只执行一遍！
   - 从 **Figure 2(a)** 和 **Figure A.1(a)** 的蓝色箭头可以精确读出论文正文未逐层展开的 **KV Bridging 拓扑**：
     - `L29 (Global)` 从 **Pass 2 的 `L23` 输入** 构建 K/V；
     - `L35 (Global)` 与 `L41 (Global)` 从 **Pass 2 的 `L11` 输入** 构建 K/V；
     - 绿色箭头 **KV Reuse** 则由 `L23 → L24–28`、`L29 → L30–34`、`L35 → L36–40`、`L41 → L42–46` 逐组传递 K/V 及稀疏选中的 Token 索引。

---

<a id="sec-design-space"></a>

## 4. 循环设计空间拆解：五种受控模型如何拉开差距？

论文设计了一套极其干净的 **5 模型受控对照矩阵**（§2，PDF 第 3–4 页），从同一个 708.9B 预训练检查点出发，在完全相同的训练数据、顺序与超参数下对比两个正交设计轴：**（1）执行顺序**（逐层原地重复 vs 整块重复）；**（2）参数共享粒度**（全共享 vs 仅共享路由专家 vs 完全不共享）。

![图 2：MiMiMo 架构与五种受控对比模型](figures/fig2_variants.png)
> **图源与读图指南**：原论文 **Figure 2**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 3 页，源码 `figures/loop_variants.tex`）。  
> - **怎么读**：(a) 给出 MiMiMo 完整层级拓扑——橙色回边将 `L23` 输出送回 `L2` 执行 Pass 2，蓝色箭头为 KV bridging，绿色箭头为 KV reuse；(b) 将 5 个模型的实际执行序列横向展开，每个方块的上部窄条代表**注意力/路由器/归一化等非专家权重（占块参数 2%）**，下部宽块代表**384 个路由专家（占块参数 98%）**；**橙色 = 共享同一份权重，紫色 = 独立副本**。  
> - **核心对比**：后四个模型（Layer loop、Model loop、Expert-tied loop、Depth upcycling）均执行 **69 层/token**、拥有相同的推理/训练 FLOPs，唯一区别在于执行顺序与哪些权重被绑定。

### 五种对照模型的设计矩阵

| 模型名称 | 执行顺序（`L2–L23` 块） | 总执行层数 | 共享哪些权重 | 独立副本（每遍各自拥有） | 700B 增量参数 | 24B 增量参数 |
|---|---|---|---|---|---|---|
| **Vanilla** | 单遍 `L2, L3, ..., L23` | `47`（24B: `12`） | 无循环 | — | `0` | `0` |
| **Layer loop**（Sequence 序） | 逐层原地重复 `L2, L2, L3, L3, ..., L23, L23` | `69`（24B: `18`） | 全部权重 | 无 | `0` | `0` |
| **Model loop**（Cycle 序） | 整块重复 `(L2..L23) → (L2..L23)` | `69`（24B: `18`） | 全部权重 | 无 | `0` | `0` |
| **Expert-tied loop（MiMiMo）** | 整块重复 `(L2..L23) → (L2..L23)` | `69`（24B: `18`） | **仅 384 个路由专家**（`98%` 块参数） | 注意力、路由器、常驻共享专家、专家潜空间进出投影、归一化、mHC 残差混合参数 | **`+5.26B (+0.74%)`** | **`+0.5%`** |
| **Depth upcycling**（24B 从头为 **18-layer**） | 整块重复 `(L2..L23) → (L2'..L23')` | `69`（24B: `18`） | **无**（完全不共享） | 块内全部权重（含 384 个路由专家） | `+271.0B (+38.2%)` | `+53%` |

### 关键实验结论一：为什么整块重复（Model loop）全面碾压逐层原地重复（Layer loop）？

![图 3：700B SFT 下三种循环变体的 Loss 与 DeepSWE 对比](figures/fig3_sharing.png)
> **图源与读图指南**：原论文 **Figure 3**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 5 页，源码 `figures/sharing.pdf`）。  
> - **怎么读**：橙线 = Expert-tied loop（MiMiMo），绿线 = Model loop，蓝线 = Layer loop（因明显落后在 1084 步提前终止，最后评估点为 67B tokens），灰线 = Vanilla。三栏分别为验证集 Loss、域外 Held-out Loss 与 DeepSWE 通过率。  
> - **能推出什么**：在等算力、零新增参数的直接对决中，Model loop 全面领先 Layer loop；在此基础上仅解绑 0.74% 的非专家权重（Expert-tied loop），三项指标在几乎每个检查点上都进一步拉开显著优势。

![图 4：24B 12 层继续预训练下三种循环变体的排序复现](figures/fig4_design12.png)
> **图源与读图指南**：原论文 **Figure 4**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 5 页，源码 `figures/design12.pdf`）。  
> - **怎么读**：纵轴为相对 Vanilla 模型的 Loss 差值（越负越好），顶部刻度 `2× / 4× / 6×` 标出 20B 高质量子集完成的重复阅读轮数。三栏分别为重复数据源的验证集、非重复数据源的验证集、以及 4 个域外测试集的平均 Held-out Loss。  
> - **能推出什么**：在完全不同的规模（24B vs 700B）和训练范式（继续预训练 vs SFT）下，三种循环的优劣排序完全复现：`Expert-tied loop > Model loop > Layer loop > Vanilla`。

- **量化差距**：
  - 在 700B SFT 的 67B token 节点上，Layer loop 相对 Vanilla 的验证 Loss 仅降低 `0.027`，只有 Model loop（`-0.053`）的一半；DeepSWE 通过率更是相差 **16.2 个百分点**（`22.7%` vs `38.9%`），因此在 1084 步被提前终止（§3、Table E.1，PDF 第 5、17 页）。
  - 在 24B 继续预训练（Figure 4）和 24B 从头预训练（Table E.3）的所有 6 个检查点上，Model loop 均稳定领先 Layer loop。
- **对比前人文献的修正**：Takase & Kiyono (2023) 在早期小模型翻译任务上曾认为 Sequence（Layer loop）与 Cycle（Model loop）各有胜负；本论文在 24B–700B 规模的三种训练范式下全部复现出 **Cycle > Sequence**，这与 Du et al. (2024, *Stacking Your Transformers*) 在模型生长研究中“整栈堆叠优于逐层原地插值”的发现一致（§6，PDF 第 10 页）。
- **直觉解释（本文分析）**：Transformer 的不同深度层具有明确的分工层级（浅层聚合局部词法与句法，深层整合全局语义与推理规划）。整块循环把“第 23 层的高层全局上下文”喂回“第 2 层”重新做一轮自底向上的精细重算，形成真正的多轮迭代推理；而逐层原地重复强迫第 $\ell$ 层在尚未看到高层全局汇聚信号时就立刻对自己做二次变换，退化成了“局部加深单层非线性”，难以重构长程依赖。

### 关键实验结论二：为什么“在预训练模型上解绑非专家”最优，但“从头训练时全共享”反超？

- **预训练底座（700B SFT & 24B CPT）**：
  - 在 700B SFT 的每个检查点上，Expert-tied loop 的验证 Loss 与 Held-out Loss 都低于 Model loop；87B 终点时 DeepSWE 领先 **6.8 个百分点**（`44.0%` vs `37.2%`），AutomationBench 领先 `3.8 pp`（`44.3%` vs `40.5%`），内部基准领先 `1.5 pp`（`49.7%` vs `48.2%`）（§3、Table E.1）。
  - 在 24B CPT 的全部 6 个检查点上，Expert-tied loop 同样全面压过 Model loop（Figure 4、Table E.2）。
- **从头预训练（24B From-Scratch）出现反转**：
  - 在 24B 从头训练中（Table E.3，PDF 第 18 页），**Model loop 反超 Expert-tied loop**：162B 终点时，重复数据源验证 Loss 为 `1.402` vs `1.419`（原文未舍入差值 `0.016`），非重复源验证 Loss `1.540` vs `1.548`，Held-out Loss `2.310` vs `2.316`。
- **原论文指出的关键原因（§3 & App. C）**：
  - 在预训练微调/继续预训练中，Expert-tied loop 两遍的非专家权重（Attention、Router、Norms 等）**都从同一个预训练层初始化**，起点对齐，随后只需微小分化就能分别服务 Pass 1（初读/粗路由）和 Pass 2（再读/精路由），同时把占 98% 参数的路由专家牢牢锁在同一组权重上。
  - 而在从头训练实验里，作者把两遍的非专家权重做成了**彼此独立的随机初始化**（independent random initializations），既失去了早期的表示对齐，也削弱了共享约束。*(注：从头训练时如果让两遍非专家“同随机初始化后解绑”是否能缩小差距，论文未做消融。)*

---

<a id="sec-mechanism"></a>

## 5. 核心机制与数学形式化：MiMiMo 展开路径与参数账本

![图 A.1：MiMiMo 展开执行图与单层 Expert-Tied 结构剖面](figures/figA1_arch_full.png)
> **图源与读图指南**：原论文 **Figure A.1**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 14 页，源码 `figures/arch_full.tex`）。  
> - **怎么读**：(a) 把 MiMiMo 完整展开为实际执行的 69 层自底向上流水线（`L0–1` → Pass 1 `L2–23` → Pass 2 `L2–23` → Cross-Decoder `L24–46`）；注意 Pass 1 的 `L11/L23` 没有蓝色连线连向 Cross-Decoder，**只有 Pass 2 的 `L11` 与 `L23` 输入被桥接到 `L29/L35/L41`**。(b) 放大展示循环块内任意一层 $\ell \in \{2,\dots,23\}$ 在 Pass 1 与 Pass 2 中的内部结构：两遍各有独立的 Attention、Router（以及未画出的共享专家、专家潜空间投影、Norm、mHC 混合参数），但路由箭头指向**同一组 384 个路由专家权重**。

### 5.1 展开前向传播的形式化表达（基于 §2 & Appendix A 重建）

> *说明：原论文正文未列出显式递推公式，以下符号体系严格依据 §2、Appendix A 与 Figure A.1 重建，用于精确刻画张量流与共享边界。*

设输入序列经嵌入层与 `L0–L1`（Prelude）处理后的 4 流超连接隐状态为 $\mathbf{H}^{(0)} \in \mathbb{R}^{L \times 4 \times d}$（其中 $d = 4096$，$L$ 为序列长度）。对循环块内的任意层 $\ell \in \{2,\dots,23\}$ 与遍次 $p \in \{1, 2\}$，定义单层变换：

$$
\mathbf{H}_{\ell}^{(p)} = \mathcal{F}_{\ell}\!\left(\mathbf{H}_{\ell-1}^{(p)};\; \underbrace{\Theta_{\ell}^{\text{attn},(p)},\; \Theta_{\ell}^{\text{router},(p)},\; \Theta_{\ell}^{\text{misc},(p)}}_{\text{Per-pass 独立拷贝 }(0.74\%)},\; \underbrace{\Theta_{\ell}^{\text{experts}}}_{\text{两遍共享 }(98\% \text{ of block})}\right)
$$

其中：
- **Per-pass 独立参数**（每遍一套，均从原预训练层 $\ell$ 拷贝初始化）包含 6 类组件（Appendix A，PDF 第 14 页）：
  1. 自注意力参数 $\Theta_{\ell}^{\text{attn},(p)}$（滑窗 `w=512` 或 `L11/L23` 全局注意力）
  2. MoE 门控路由器 $\Theta_{\ell}^{\text{router},(p)}$（将每个 token 路由至 384 专家中的 Top-8）
  3. 常驻共享专家（the expert that every token uses）
  4. 进出专家潜空间的投影矩阵（projections into and out of the latent space of the experts）
  5. 归一化层参数（normalization）
  6. 4 流超连接残差混合参数（residual-mixing parameters）
- **两遍绑定参数** $\Theta_{\ell}^{\text{experts}}$：仅指每层的 **384 个路由专家**权重矩阵。
- **遍次衔接**：
  - Pass 1 输入：$\mathbf{H}_{1}^{(1)} = \text{Layer}_1(\text{Layer}_0(\mathbf{H}_{\text{emb}}))$；逐层执行至 $\mathbf{H}_{23}^{(1)}$。
  - Pass 2 输入：$\mathbf{H}_{1}^{(2)} = \mathbf{H}_{23}^{(1)}$（第二遍直接读取第一遍第 23 层输出，**未引入额外门控或残差锚点**）；逐层执行至 $\mathbf{H}_{23}^{(2)}$。
- **KV 缓存与 Cross-Decoder 读取**：
  - **两遍各自计算自己的 K/V**（*Each pass computes its own keys and values*, App. A）。
  - Cross-Decoder（`L24–L46`）**仅消费 Pass 2**：
    - `L24–L28`（Sparse ×5）复用 Pass 2 的 `L23` 全局 K/V 与选中 token；
    - `L29`（Global）从 Pass 2 中 `L23` 的输入构建 K/V，并被 `L30–L34` 复用；
    - `L35`（Global）与 `L41`（Global）从 Pass 2 中 `L11` 的输入构建 K/V，分别被 `L36–L40` 与 `L42–L46` 复用。

### 5.2 参数账本与训练算力代价（论文 App. A & `numbers.tex`）

| 账目 | 数值 | 计算验证与说明 |
|---|---|---|
| 底座总参数 | **`708.9B`** | 含约 `139B` hashed n-gram 嵌入表 + 小型视觉/音频编码器；单 token 激活约 `24B` |
| `L2–L23` 整块参数（Depth Upcycling 增量） | **`+271.0B`（`+38.2%`）** | `271.0 / 708.9 = 38.23%`（论文正文简称 `38%`） |
| 其中：`L2–L23` 的 384 路由专家参数 | **`265.8B`** | 占该 22 层块总参数的 **`265.8 / 271.0 = 98.1%`**（论文报告 `98%`） |
| 其中：`L2–L23` 的全部非专家参数（MiMiMo 增量） | **`+5.26B`（`+0.74%`）** | `5.26 / 708.9 = 0.742%`；仅为 Upcycling 增量的 **`1 / 51.5`**（论文称 `one-fiftieth`） |
| 理论层执行倍率 vs 实测训练步时倍率 | **`69 / 47 = 1.47×`** vs **`~1.7×`** | 同 GPU 数量下，Model loop 单步训练耗时约为 Vanilla 的 `1.7×`（高于层数比 `1.5×`，源于更长反向传播与通信/激活开销） |
| SFT 优化器与批量 | Muon（矩阵参数）+ AdamW（其余参数） | Global batch = `64 × 1M (2²⁰) = 67M` tokens/step；1300 步 = `87B` tokens；Peak LR `5×10⁻⁵`（75 步 warmup，线性衰减至 `5×10⁻⁶`）；WD `0.1`；Grad clip `2.0` |

> **为什么路由专家占比高达 98%，而解绑其余 2% 却如此有效？（本文分析）**  
> 在 384 专家、Top-8 激活的超稀疏 MoE 里，注意力层、路由器和归一化层的参数量几乎可以忽略不计（仅 `~0.24B/层`），但它们掌握着**“每一遍该看哪些历史上下文（Attention）”**和**“每一遍该把当前隐状态派发给哪 8 个知识/计算专家（Router）”**的指挥权。解绑这 2% 的控制面权重，相当于让 Pass 1 和 Pass 2 拥有各自的“大脑调度器”，可以动态组合同一套 265.8B 专家库中的不同专家子集——既释放了两次执行的功能分化，又避免了多存 265.8B 专家副本带来的显存灾难与记忆化过拟合！

---

<a id="sec-param-eff"></a>

## 6. 发现一：参数效率——用 1/50 的增量参数在 700B SFT 上追平甚至超越 Depth Upcycling

![图 5：700B SFT 下 Expert-Tied Loop 与 Depth Upcycling 的全程对比](figures/fig5_match.png)
> **图源与读图指南**：原论文 **Figure 5**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 6 页，源码 `figures/match.pdf`）。  
> - **怎么读**：橙线 = Expert-tied loop（`+0.74%` 参数），紫线 = Depth upcycling（`+38%` 参数），灰线 = Vanilla。三栏依次为：(a) 8555 条验证集 Loss 随训练 Token 的变化曲线；(b) 5047 条域外 Held-out Loss 曲线；(c) 87B 终点三项 Agent 基准通过率柱状图。  
> - **关键观察**：
>   1. 在图 5(a) 中，所有模型都在 `27B` tokens 左右达到验证 Loss 最低点，随后因为样本重复开始回升（过拟合）；但 Vanilla 从 `0.562` 飙升至 `0.643`（**上升 `+0.082`**），而 MiMiMo 仅从 `0.529` 微升至 `0.571`（**上升 `+0.042`**，几乎减半），并且从 `40B` tokens 起全程稳居最低验证 Loss 与最低 Held-out Loss！
>   2. 在图 5(c) 中，多花 **265.8B** 专家参数的 Depth Upcycling 仅仅在训练 Loss 上多拟合了 `0.017`（`0.330` vs `0.347`），在未见数据与 Agent 基准上没有任何决定性优势：DeepSWE `45.1%` vs `44.0%`、AutomationBench `44.8%` vs `44.3%`、内部基准反被 MiMiMo 以 `49.7%` vs `47.2%` 超越。
> - **不能推出什么**：单次 SFT 87B tokens 尚不足以让 Upcycling 严重崩盘（两者验证 Loss 差距仅 `0.002`），所以图 5 只能证明“**在 SFT 预算内，复制专家纯粹浪费 38% 参数**”；真正证明“共享权重会反超 Upcycling”的决定性证据在下一节（§7）。

---

<a id="sec-regularization"></a>

## 7. 发现二：结构自正则化——共享权重（而非深度本身）抵抗多轮数据过拟合

这是整篇论文最具洞察力、因果链条最严密的部分（§4，PDF 第 7–9 页）。作者分两步完成了完整的因果归因：
1. **第一步（§4.1，700B SFT）**：证明在多轮重复训练的 Agent 数据上，循环模型出现典型的**正则化指纹**——训练 Loss 更高、验证/域外 Loss 更低，且差距随重复次数单调扩大；并通过“零重复 SFT 对照实验（Appendix D）”确认该反转仅由数据重复触发。
2. **第二步（§4.2，24B 重度训练）**：用“同深度但不共享权重”的模型（CPT 中的 Upcycling、From-scratch 中的 18-layer）把**深度效应**与**权重共享效应**彻底剥离，并用两份专家权重的相对距离 $\|W_1 - W_2\|_F / \|W_2\|_F$ 直接揭示过拟合的物理机制！

### 7.1 证据链 1：700B SFT 的重复次数分层解剖

![图 6：700B SFT 按重复次数分层的已见/未见样本 Loss 差与验证增益](figures/fig6_marks.png)
> **图源与读图指南**：原论文 **Figure 6**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 7 页，源码 `figures/marks.pdf`）。  
> - **怎么读**：
>   - **(a) 已见 vs 未见样本直接对照（87B 终点）**：空心柱为从 75 个训练源各抽 1 条**已训练样本（seen）**的 Loss 差（Loop − Vanilla），实心柱为从 89 个源各抽 1 条**未见验证样本（unseen）**的 Loss 差。注意零线上下翻转的剪刀差！在 `1×` 与 `2–3×` 源上，循环模型连已见样本 Loss 都更低；但到 `4–6×` 和 `8×` 源时，已见样本 Loss 翻正到 **`+0.029`**（循环模型**拒绝死记硬背**），而未见样本 Loss 反而一路下探至 **`-0.089`**（泛化优势暴增）！
>   - **(b) 按训练轮数分组的验证增益随训练进程的变化**：顶部 `2×/3×/4×/5×` 标出当前批次平均已见次数达到对应值的节点（`24B / 46B / 62B / 82B` tokens）。`1×` 源的增益几乎横平（`0.023 → 0.030`），而 `8×` 源的验证增益从 27B 时的 `0.036` 一路攀升至 87B 时的 **`0.105`**（近 3 倍放大）！
>   - **(c) 域外 Held-out Loss（36 个外部管线来源，5047 条轨迹）**：Vanilla 全程停滞甚至略升（`1.753 → 1.756`），MiMiMo 相对优势从 27B 时的 **`0.043`** 扩大到 87B 时的 **`0.057`（`-3.2%`）**。
> - **反向对照（零重复 SFT，Appendix D）**：在单独的 1-epoch 无重复 SFT（100B tokens，Vanilla vs Model loop）中，Model loop 的训练 Loss 从 20B 到 100B **始终低于** Vanilla（终点低 `0.025`），从未发生交叉；67B 时 DeepSWE `18.6%` vs `5.1%`，Held-out Loss 低 `0.041`。这反证了图 1(b) 约 `46B` tokens 处的训练 Loss 交叉（以及终点 `+0.014`）**完全是循环结构抗拒重复样本记忆化的表现**，而非优化欠拟合！

### 7.2 证据链 2：为什么是“共享权重”而不是“更深”在起正则化作用？

面对 §6 的结果（SFT 中 Upcycling 验证 Loss 为 `0.573`，仅略逊于 MiMiMo 的 `0.571`），审稿人必然会追问：**“会不会仅仅是 69 层的深度本身抗过拟合，共享权重并不关键？”**

作者用 24.1B 12 层模型的两套重度重复训练（`162B` tokens，其中 `85%` 来自约 `20B` tokens 的高质量网页/代码子集，重复阅读 **`6.9` 遍**）给出了一锤定音的答案：

![图 7：24B 继续预训练中 MiMiMo 甩开 Depth Upcycling，以及 Upcycling 两份专家权重的漂移距离](figures/fig7_heavy.png)
> **图源与读图指南**：原论文 **Figure 7**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 8 页，源码 `figures/heavy.pdf`）。  
> - **怎么读**：(a) 24B 继续预训练中相对 Vanilla 的训练 Loss 差（51 步滑动均值），紫线（Upcycling）每当进入新一轮重复数据就断崖式下台阶，最终低至 **`-0.116`**（比 MiMiMo 的 `-0.024` 再低 `0.092`），呈现教科书级的“逐轮死记”阶梯曲线；(b) 重复源验证 Loss 差，前 3 遍（81B 前）Upcycling 与 MiMiMo 几乎贴在一起，第 4 遍之后 Upcycling 直线恶化，最终**反超 Vanilla `+0.020`**，而 MiMiMo 稳稳守住 **`-0.060`**；(c) 测量 Upcycling 两份专家权重之间的相对 Frobenius 距离 $\lVert W_1 - W_2\rVert_F / \lVert W_2\rVert_F$：在 700B SFT（低学习率 `5×10⁻⁵`）结束时两份副本仅分开 **`5.2%`**，所以 SFT 中的 Upcycling **事实上还在“伪共享”**；而在 24B 继续预训练（高学习率 `1.5×10⁻³`）下，两份副本漂移分开了 **`79%`**，一旦共享约束瓦解，过拟合立刻爆发！

![图 8：24B 从头预训练对比及三套实验终点验证 Loss 汇总](figures/fig8_scratch.png)
> **图源与读图指南**：原论文 **Figure 8**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 8 页，源码 `figures/scratch.pdf`）。  
> - **怎么读**：(a)(b) 为 24B 从头训练（162B tokens，同样读 6.9 遍高质量子集），深紫线为随机独立初始化的 **18-layer 模型**（与循环等深但从第 0 步起两遍权重完全无关）。其训练 Loss 同样呈剧烈阶梯暴跌至 `-0.154`（绝对值 `0.729` vs MiMiMo `0.851`），但验证 Loss 在 4 遍后失控飙升至 **`+0.106`（远差于 12 层 Vanilla）**；反观三种循环模型（Layer `-0.020`、Expert-tied `-0.037`、Model `-0.053`）全部保持正收益！(c) 把全部三套实验终点画在同一坐标系下，呈现完美的单调对应关系：
>   - **SFT**（Upcycling 副本距离 `5.2%`）：循环 `-0.072` vs Upcycling `-0.070`（几乎持平）
>   - **继续预训练**（Upcycling 副本距离 `79%`）：循环 `-0.060` vs Upcycling `+0.020`（Upcycling 崩坏反超 Vanilla）
>   - **从头训练**（两遍 100% 独立初始化）：循环 `-0.037`（Model loop `-0.053`）vs 18-layer `+0.106`（严重过拟合）

**因果结论**：作者据此提出清晰假说——**第二遍前向之所以能起正则化作用，本质上依赖第二遍与第一遍之间的权重绑定关系**；Upcycling 在轻量 SFT 中显得抗过拟合，仅仅是因为小学习率下两份副本还没来得及漂移分开（仅差 `5.2%`），而循环架构通过结构硬绑定把这份正则化效应永久锁死（§4.2，PDF 第 9 页）。

---

<a id="sec-token-eff"></a>

## 8. 发现三：Token 效率——用“深度思考”换掉 1/3 的冗余交互轮次

在 Agent 评测中，如果循环模型靠“吐出更长的推理链”换取更高分数，那工程价值会大打折扣。论文 §5 的结果恰恰相反：**MiMiMo 在大幅提分的同时，把每条 Rollout 的生成 Token 砍掉了 `11%–36%`**！

![图 9：三项 Agent 基准的生成 Token 数、模型请求数与同题通过 Token 对比](figures/fig9_rollout.png)
> **图源与读图指南**：原论文 **Figure 9**（[`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1)，PDF 第 9 页，源码 `figures/rollout.pdf`）。  
> - **怎么读**：深灰 = Vanilla，橙色 = Expert-tied loop（MiMiMo），均为 87B 终点检查点、FP8 / 512K 上下文评测。(a) 全量 Rollout 平均生成 Token 数（含 reasoning）；(b) 全量 Rollout 平均模型调用次数（requests）；(c) **排除“难度选择偏差”的同题对照**——仅统计两个模型都至少通过一次的任务子集（DeepSWE `47/113` 题、AutomationBench `170/600` 题、内部基准 `98/200` 题）上各自通过 Rollout 的平均生成 Token 数。  
> - **为什么图 9(c) 至关重要**：因为失败的 Rollout 往往容易陷入死循环直到撞到步数/时间上限，如果只看全量均值 (a)，有人会质疑“是不是因为 Vanilla 失败的题更多才显得长？”图 9(c) 把统计范围严格锁定在**两模型都成功解出的同一批题目**，结果 MiMiMo 依然少用 **`32%` / `14%` / `38%`** 的 Token，彻底排除了“失败轨迹拉长均值”的混淆！

### 深入拆解：Token 节省到底来自“单轮说得更短”，还是“少走弯路、少调用几次工具”？（含本文推导）

把图 9(a) 与图 9(b) 的原始数值相除，可以得到一个极具启发性的机制分解（下表末列为本文根据图 9a/9b 原始数据计算的衍生均值，非论文直接列表）：

| 评测基准（规模与协议） | 模型 | 通过率 (%) | 平均生成 Token / Rollout | 平均模型请求数 / Rollout | 衍生：单次请求平均 Token（本文推导） | 同题通过子集 Token（$n$ 题） |
|---|---|---:|---:|---:|---:|---:|
| **DeepSWE**<br>（113 题 × 3 rollouts，4h 上限） | Vanilla | `23.0%` | `122K` | `185` | `~659` | `104K`（$n=47$） |
| | **MiMiMo** | **`44.0%`（`+20.9 pp`）** | **`83K`（`-32%`）** | **`123`（`-33%`）** | `~675`（基本不变） | **`70K`（`-32%`）** |
| **AutomationBench**<br>（600 题 × 1 rollout，≤50 步） | Vanilla | `35.8%` | `8.8K` | `18.5` | `~476` | `8.0K`（$n=170$） |
| | **MiMiMo** | **`44.3%`（`+8.5 pp`）** | **`7.8K`（`-11%`）** | **`17.9`（`-3%`）** | `~436`（略降 `-8%`） | **`6.8K`（`-14%`）** |
| **Internal Feature-Request**<br>（200 题 / 167 仓 × 3 rollouts，3h 上限） | Vanilla | `40.5%` | `77K` | `103` | `~748` | `54K`（$n=98$） |
| | **MiMiMo** | **`49.7%`（`+9.2 pp`）** | **`49K`（`-36%`）** | **`66`（`-35%`）** | `~742`（基本不变） | **`34K`（`-38%`）** |

**核心洞察**：
- 在两个长程代码工程基准（DeepSWE、内部基准）上，MiMiMo 的**单次请求生成长度几乎与 Vanilla 一致**（`~675 vs ~659`、`~742 vs ~748` tokens/request），论文也明确指出 *"each about as long as the vanilla model's"*（§5，PDF 第 9 页）；真正的 Token 节省（`-32%` 与 `-36%`）几乎全部来自**交互请求数减少约 1/3**（`185 → 123`，`103 → 66`）。也就是说，额外的潜空间计算深度让模型在每一轮决策、代码定位或工具调用时**更少走弯路、更少盲目试错**！
- 而在短交互步数的 REST API 业务流（AutomationBench，上限 50 步）上，请求数仅微降 `-3%`（`18.5 → 17.9`），但每次请求的文字思考略精简，合计减少 `-11%` Token（同题子集 `-14%`）。
- **推理总成本的冷静算账（本文分析）**：MiMiMo 每生成一个 Token 需要执行 `69/47 = 1.47×` 层，若简化近似按 `~1.47×` 单 Token 解码计算量估算，在 DeepSWE（`-32%` tokens）上总解码层执行次数约为 `1.47 × 0.68 ≈ 1.00×`（大致打平），在内部基准（`-36%` tokens）上约为 `1.47 × 0.64 ≈ 0.94×`（甚至可能略低），同时还省掉了 **1/3 的外部环境工具执行、测试沙盒等待和长上下文重复 Prefill 开销**！不过在 AutomationBench（`-11%` tokens）上，`1.47 × 0.89 ≈ 1.31×`，净计算量仍会增加。由于论文未测量真实推理延迟与吞吐，这部分收益需结合实际服务引擎与工作负载实测验证。

---

<a id="sec-full-tables"></a>

## 9. 实验全景账本：三套训练范式完整数值核对

以下三张表完整收录论文 Appendix E（Tables E.1–E.3，PDF 第 17–18 页）的全部检查点数据，便于长期查阅与复核。

### 9.1 700B Agentic SFT 全程结果（Table E.1，87B Tokens）

| 模型 | 27B | 40B | 54B | 67B | 87B | | 27B | 40B | 54B | 67B | 87B |
|---|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|
| ***Training loss*** | | | | | | ***DeepSWE (%)*** | | | | | |
| Vanilla | `0.494` | `0.444` | `0.407` | `0.368` | `0.333` | | `4.7` | `12.7` | `17.1` | `18.9` | `23.0` |
| Upcycling | `0.482` | `0.436` | `0.402` | `0.365` | `0.330` | | `19.2` | `33.9` | `42.8` | `41.3` | `45.1` |
| **Expert-tied (MiMiMo)** | `0.485` | `0.442` | `0.412` | `0.379` | `0.347` | | `21.8` | `30.4` | `35.1` | `41.0` | **`44.0`** |
| Model loop | `0.492` | `0.447` | `0.416` | `0.382` | `0.350` | | `19.5` | `33.0` | `33.6` | `38.9` | `37.2` |
| Layer loop | `0.493` | `0.447` | `0.414` | `0.377` | — | | `7.7` | `22.1` | `23.0` | `22.7` | — |
| ***Validation loss*** | | | | | | ***AutomationBench (%)*** | | | | | |
| Vanilla | `0.562` | `0.574` | `0.586` | `0.614` | `0.643` | | — | — | — | `36.5` | `35.8` |
| Upcycling | `0.528` | `0.530` | `0.539` | `0.552` | `0.573` | | — | — | `39.8` | `42.7` | `44.8` |
| **Expert-tied (MiMiMo)** | `0.529` | **`0.529`** | **`0.535`** | **`0.551`** | **`0.571`** | | — | — | `40.5` | `42.7` | **`44.3`** |
| Model loop | `0.537` | `0.537` | `0.542` | `0.560` | `0.582` | | — | — | `40.7` | `40.3` | `40.5` |
| Layer loop | `0.552` | `0.559` | `0.569` | `0.587` | — | | — | — | — | `38.0` | — |
| ***Held-out loss*** | | | | | | ***Internal benchmark (%)*** | | | | | |
| Vanilla | `1.753` | `1.750` | `1.754` | `1.755` | `1.756` | | — | — | — | `40.2` | `40.5` |
| Upcycling | `1.710` | `1.702` | `1.702` | `1.702` | `1.702` | | — | — | `48.0` | `47.8` | `47.2` |
| **Expert-tied (MiMiMo)** | `1.710` | `1.702` | **`1.700`** | **`1.699`** | **`1.699`** | | — | — | `48.5` | `48.0` | **`49.7`** |
| Model loop | `1.728` | `1.713` | `1.712` | `1.711` | `1.710` | | — | — | `43.8` | `48.0` | `48.2` |
| Layer loop | `1.742` | `1.737` | `1.739` | `1.738` | — | | — | — | — | `43.0` | — |

### 9.2 24.1B 12 层继续预训练全程结果（Table E.2，162B Tokens / 重复子集 6.9 遍）

| 指标 / 模型 | 27B (1.1×) | 54B (2.3×) | 81B (3.4×) | 107B (4.6×) | 134B (5.7×) | 162B (6.9×) |
|---|---:|---:|---:|---:|---:|---:|
| **Training loss** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `1.158` / `1.129` / `1.137` / `1.143` / `1.149` | `1.080` / `1.035` / `1.056` / `1.061` / `1.068` | `1.014` / `0.953` / `0.989` / `0.995` / `1.001` | `0.946` / `0.868` / `0.921` / `0.928` / `0.932` | `0.873` / `0.776` / `0.849` / `0.856` / `0.858` | `0.796` / `0.680` / `0.772` / `0.780` / `0.781` |
| **Val (repeated sources)** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `1.187` / `1.154` / `1.159` / `1.164` / `1.169` | `1.198` / `1.152` / `1.154` / `1.156` / `1.171` | `1.231` / `1.184` / `1.184` / `1.195` / `1.207` | `1.278` / `1.261` / **`1.214`** / `1.220` / `1.252` | `1.328` / `1.349` / **`1.277`** / `1.281` / `1.317` | `1.417` / `1.437` / **`1.357`** / `1.363` / `1.382` |
| **Val (other sources)** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `1.458` / `1.432` / `1.436` / `1.440` / `1.445` | `1.461` / `1.427` / `1.430` / `1.434` / `1.443` | `1.465` / `1.427` / `1.432` / `1.439` / `1.448` | `1.469` / `1.437` / **`1.430`** / `1.437` / `1.452` | `1.469` / `1.440` / **`1.433`** / `1.439` / `1.455` | `1.476` / `1.440` / **`1.437`** / `1.445` / `1.455` |
| **Held-out loss** — Vanilla / Upcycling / **Expert-tied** / Model / Layer | `2.151` / `2.055` / `2.071` / `2.096` / `2.106` | `2.169` / `2.051` / `2.068` / `2.073` / `2.110` | `2.236` / `2.099` / `2.112` / `2.134` / `2.159` | `2.264` / `2.148` / **`2.108`** / `2.136` / `2.190` | `2.278` / `2.167` / **`2.132`** / `2.163` / `2.209` | `2.290` / `2.145` / **`2.114`** / `2.152` / `2.188` |

### 9.3 24.1B 12 层从头预训练全程结果（Table E.3，162B Tokens / 重复子集 6.9 遍）

| 指标 / 模型 | 27B (1.1×) | 54B (2.3×) | 81B (3.4×) | 107B (4.6×) | 134B (5.7×) | 162B (6.9×) |
|---|---:|---:|---:|---:|---:|---:|
| **Training loss** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `1.513` / `1.493` / `1.511` / `1.495` / `1.515` | `1.298` / `1.255` / `1.278` / `1.267` / `1.284` | `1.193` / `1.130` / `1.168` / `1.161` / `1.174` | `1.099` / `1.011` / `1.072` / `1.068` / `1.079` | `0.997` / `0.877` / `0.969` / `0.967` / `0.976` | `0.883` / `0.729` / `0.851` / `0.854` / `0.860` |
| **Val (repeated sources)** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `1.478` / `1.460` / `1.472` / **`1.456`** / `1.478` | `1.313` / `1.282` / `1.292` / **`1.276`** / `1.299` | `1.277` / `1.254` / `1.247` / **`1.238`** / `1.263` | `1.303` / `1.291` / `1.264` / **`1.255`** / `1.278` | `1.349` / `1.411` / `1.314` / **`1.305`** / `1.327` | `1.456` / `1.561` / `1.419` / **`1.402`** / `1.435` |
| **Val (other sources)** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `1.836` / `1.817` / `1.832` / `1.821` / `1.839` | `1.653` / `1.622` / `1.635` / `1.624` / `1.641` | `1.598` / `1.566` / `1.572` / **`1.563`** / `1.581` | `1.581` / `1.550` / `1.551` / **`1.543`** / `1.559` | `1.573` / `1.555` / `1.542` / **`1.535`** / `1.550` | `1.580` / `1.559` / `1.548` / **`1.540`** / `1.556` |
| **Held-out loss** — Vanilla / 18-layer / Expert-tied / **Model** / Layer | `2.738` / `2.723` / `2.722` / **`2.703`** / `2.737` | `2.399` / `2.360` / `2.365` / **`2.318`** / `2.386` | `2.354` / `2.297` / `2.290` / **`2.255`** / `2.321` | `2.352` / `2.302` / `2.274` / **`2.242`** / `2.305` | `2.373` / `2.373` / `2.293` / **`2.271`** / `2.315` | `2.407` / `2.385` / `2.316` / **`2.310`** / `2.346` |

---

<a id="sec-landscape"></a>

## 10. 放入 Loop Transformer Atlas 全景：横向坐标与路线对比

为了把 MiMiMo 放进本图谱的四层十三族体系（[`Loop_Transformer_Survey_zh_illustrated.md`](../../survey/Loop_Transformer_Survey_zh_illustrated.md)），下面将其与代表性的超大规模/MoE/YOCO-CED 循环模型逐项对齐：

| 模型 / 论文 | 机构与时间 | 参数规模与底座 | 循环位置与轮数 $T$ | 共享与增量参数策略 | 跨轮 KV 处理 | 核心贡献与差异化定位 |
|---|---|---|---|---|---|---|
| **MiMiMo**（`arXiv:2612.13385v1`） | 小米 LLM-Core & SJTU（2026-12） | **708.9B MoE**（24B 激活，HySparse2 + 4-stream mHC） | **Self-Decoder `L2–L23`**，$T=2$（`47→69` 层） | **全量微调/CPT**；绑定 384 路由专家（98%），解绑注意力/路由器/共享专家/Norm（**`+0.74%`**） | 两遍各自计算 K/V；Cross-Decoder 仅桥接/复用 Pass 2 | 首次在 700B 级受控验证循环的**参数效率 + 结构自正则化 + Agent Token 效率** |
| **[Looped DeepSeek-V4.1](../../docs/looped-deepseek-v4.1.md) 路线 A**（`v4.1`） | 社区开源（2026-12） | **552B MoE**（16B/8B 激活，非对称 CED + mHC） | **Decoder 中段 `L24–L35`**，$T=2/3$ | **100% 冻结 552B 底座**，仅训 **`31.5M`（`0.0057%`）** 门控入口 + LoRA 适配器 | 只读 `L20` 唯一全局 KV（零新增全局 KV），每遍仅增 128-tok SWA | 极低预算（单卡 `<$50`）非侵入改造；保留 DSpark 投机草稿器 |
| **Looped CED**（`arXiv:2611.13378`） | UCSD / 清华 / 南京大学（2026-11） | 90M–340M 质量实验；552B 服务基准 | **Encoder `L2–L19`**，$T=4/8$ | 全共享原生预训练 + 随机深度训练诱导不动点 | **Last-Round KV Sharing**：只保留末轮编码器 KV（`T=8` 降 `36.8×`） | 解决多轮编码器循环的 KV 线性膨胀（MiMiMo 若扩展至 $T>2$ 可直接借鉴！） |
| **GLM-5.4**（Z.ai, 2026-11） | 智谱 Z.ai（2026-11） | 大规模旗舰检查点改造 | 中段 28 层门控块，$T=2$ | 在 GLM-5 上引入门控循环并继续训练 | 厂商披露级缓存优化 | 工业界大规模门控检查点改造路线 |
| **Foil**（`arXiv:2609.35751`）& **Tying-the-Loop**（`2606.16825`） | 学术界（2026-06/09） | 较小规模 MoE 从头预训练 | 跨层 / 循环 MoE | 提出“专家共享、注意力/路由器解绑”的思想原型 | 每遍独立注意力 | MiMiMo 首次将这一 **Expert-Tied** 思想推上 **700B** 并发现“预训练 vs 从头训”的分水岭 |
| **Universal YOCO**（`arXiv:2604.01220`） | 学术界（2026-04） | 较小规模 YOCO 架构 | Self-Decoder 循环 | 全权重共享循环 Self-Decoder，Cross-Decoder 读末轮 | Cross-Decoder 仅读末轮 KV | 架构形态上最接近 MiMiMo 的直接先驱（§6 明确致谢） |

---

<a id="sec-limitations"></a>

## 11. 局限性、未测项与工程实践启示

严格对照 `arXiv:2612.13385v1` 全文，以下几点是**论文没有实现、没有测量或尚未证明的边界**，读者与工程团队在选型时务必保持清醒：

1. **未披露真实推理延迟、吞吐（TPOT/TTFT）与长上下文 KV 显存开销**：
   - 论文只报告了训练期 Model loop 单步耗时约为 Vanilla 的 `1.7×`（App. A），**没有报告推理期 512K 上下文下的真实端到端 Wall-Clock 时间、吞吐或 Pass 1 的额外全局 KV（`L11` 与 `L23`）显存占用**。
   - 因此，MiMiMo 的“Token 效率（少 `11%–36%` 生成 Token）”尚未被直接换算为“部署美元成本或端到端时延降低”。
2. **与 Vanilla 的对比是“等训练 Token”，不是“等训练 FLOPs”**：
   - 700B SFT（87B tokens）与 24B 实验（162B tokens）中，循环模型每 token 多算 `~1.5×` 层（训练步时 `~1.7×`）。如果把额外 `1.7×` 训练算力喂给 Vanilla 训练更多非重复数据（假设还有新数据的话），对比结论可能变化；本论文设定的是**高质量数据稀缺、数据量固定、必须多轮训练**的现实场景（data-constrained regime）。
3. **固定 $T=2$，未探索 $T>2$、测试时深度外推与自适应停机**：
   - 全文所有实验均固定执行 2 遍（`T=2`），未评估训练 $T=2$ 后测试时扩到 $T=3/4$ 是否有效，也未引入每 token 动态深度（如 MoR）或强化学习后训练（RL）。
4. **基准评测未给出置信区间 / 统计显著性检验**：
   - DeepSWE 含 113 题（每题 3 rollouts），AutomationBench 600 题（每题 1 rollout），内部基准 200 题（每题 3 rollouts）。Expert-tied loop 与 Upcycling 的微小差异（如 `44.0%` vs `45.1%`、`44.3%` vs `44.8%`、`49.7%` vs `47.2%`）应按作者克制口径理解为“**大致持平**”，而非某项基准上的绝对胜出。
5. **模型权重与代码未随 v1 论文开源**：
   - 截至 `arXiv:2612.13385v1`，HySparse2 700B 与 MiMiMo 均未公开权重或训练代码，外部无法直接复现其 Agent harness 跑分。

### 可直接迁移的 4 条工程实践启示（本文分析）

1. **MoE 存量改造黄金法则——“锁专家，放控制面”**：如果你手里有一个已预训练好的超大规模 MoE 底座想加循环深度，**千万不要复制专家（Depth Upcycling）**——既暴涨 38%+ 显存，又会在重度训练中退化为记忆化过拟合；也**不要死守 100% 全权重共享**——把仅占 `<1%` 参数的 Attention、Router、共享专家、Norm 和残差混合权重复制一份独立微调，是兼得性能与正则化的甜点区。
2. **只要高价值 Agent/推理 SFT 数据需要多 epoch 训练（≥3–4 遍），就把循环视为“结构正则器”**：相比调大 Weight Decay 或 Dropout，循环共享在不削弱表达能力（反而加深计算图）的前提下天然压制样本死记硬背。
3. **YOCO / HySparse / 非对称 CED 架构天然适合把循环装在 Self-Decoder/Encoder 侧**：后半段 Cross-Decoder 只需读最后一轮表征，单次迭代增量集中在前半段；若未来推进至 $T \ge 3$，可与 **Looped CED（`arXiv:2611.13378`）的 Last-Round KV Sharing** 组合，把多轮全局 KV 增幅彻底压零。
4. **若从头预训练 MoE 循环模型，慎用独立随机初始化解绑**：如果打算在 from-scratch 预训练中使用 Expert-tied loop，应警惕独立随机初始化导致的早期表示失配（表 E.3 中 Model loop 反超 Expert-tied），可优先测试全共享基线或“共享初始化 + 后期解绑 / 低秩松弛”策略。

---

<a id="sec-faq"></a>

## 12. 常见误读、FAQ 与术语表

### 常见误读与 FAQ

- **Q1：MiMiMo 是不是只靠多算了 1.5 倍层数才赢过 Vanilla？为什么说它是“自正则化”？**  
  **A**：不是。如果只是多算层数，**Depth Upcycling** 和 **18-layer model** 与 MiMiMo 算的层数（`69` / `18`）、FLOPs 完全一模一样，但它们在多轮重复训练下（24B CPT 读 6.9 遍、From-scratch 读 6.9 遍）全都严重过拟合，验证 Loss 甚至比浅层的 Vanilla 还差（`+0.020` 和 `+0.106`），只有共享权重的循环模型保持了显著泛化优势（`-0.060` 和 `-0.037`/`-0.053`）。
- **Q2：为什么 700B SFT 里 MiMiMo 的训练 Loss 比 Vanilla 还高（`0.347` vs `0.333`），这难道不是欠拟合吗？**  
  **A**：恰恰相反。在 46B token 之前（大部分样本还没重复时），MiMiMo 的训练 Loss 一直**低于** Vanilla；而且在无重复 1-epoch SFT 中（Appendix D），循环模型的训练 Loss 全程低于 Vanilla。只有在样本反复出现（尤其是 `4–8×` 源）后，Vanilla 疯狂背诵已见轨迹压低训练 Loss，而 MiMiMo 拒绝背诵，因此已见 Loss 高 `+0.029`、未见 Loss 低 `-0.089`（Figure 6a）。
- **Q3：为什么 MiMiMo 的新增参数是 `+0.74%`（`5.26B`），而不是 `0%`？**  
  **A**：因为它采用了 **Expert-tied loop**——只绑定 `L2–L23` 的 384 个路由专家（占块参数的 `98%`，`265.8B`），但为 Pass 2 单独拷贝了每层的注意力、路由器、常驻共享专家、专家潜空间进出投影、归一化与 mHC 残差混合参数（合计 `5.26B`，占 `708.9B` 总参的 `0.74%`）。
- **Q4：MiMiMo 的“Token 效率”是不是因为 Vanilla 失败任务拖长了平均长度？**  
  **A**：论文 Figure 9(c) 专门排除了这一可能：即使严格限定在**两个模型都成功解出的同一批题目**（DeepSWE `47` 题、AutomationBench `170` 题、内部基准 `98` 题），MiMiMo 通过轨迹的生成 Token 依然少 **`32%` / `14%` / `38%`**。

### 核心术语表

| 术语 / 缩写 | 原文全称与在本文中的精确含义 |
|---|---|
| **MiMiMo** | **HySparse2 + Expert-Tied Loop** 的完整模型名称（708.9B MoE，Self-Decoder `L2–L23` 循环两遍，两遍共享 384 个路由专家）。 |
| **HySparse2** | 底座架构（Wei et al., 2026, `arXiv:2609.26368`）：YOCO 式 Self-Decoder + Cross-Decoder 混合稀疏注意力，结合 **KV Bridging** 与 **KV Reuse**。 |
| **Expert-tied loop** | 整块重复 `L2–L23`，两遍仅共享路由专家权重，注意力/路由器/共享专家/投影/归一化/残差混合各持一份副本（`+0.74%` 参数）。 |
| **Model loop / Layer loop** | 分别对应 **Cycle** 顺序（整块跑两遍 `L2..L23 → L2..L23`）与 **Sequence** 顺序（逐层原地跑两遍 `L2,L2,L3,L3,...`），二者均全权重共享（`+0%` 参数）。 |
| **Depth upcycling** | 把预训练好的 `L2–L23` 完整复制一份（含全部路由专家，`+38.2%` 参数）串在后面并独立训练；在 24B 从头训练中对应随机独立初始化的 **18-layer model**。 |
| **KV Bridging / KV Reuse** | HySparse2 的两级 KV 共享机制：Cross-Decoder 的全局层（`L29/35/41`）从 Pass 2 中 `L23`/`L11` 的输入构建 K/V（Bridging），每个稀疏层组（×5）直接复用下方全局层的 K/V 与选中 token（Reuse）。 |
| **Validation vs Held-out set** | **Validation set**（8555 条）：来自 157 个**训练同源**但未参与训练的去重轨迹，按源训练次数分层；**Held-out set**（5047 条）：来自训练混合之外 **36 个独立数据管线源**的域外去重轨迹。 |

---

<a id="sec-references"></a>

## 13. 原论文图表索引与参考文献

### 原论文全部图表与本文章节映射

| 原论文编号 | 标题概要 | PDF 页码 | 本文对应章节与本地图档 |
|---|---|---|---|
| **Figure 1** | 700B SFT 总览（参数效率 / 自正则化 / Token 效率） | p. 1 | §1 · [`fig1_overview.png`](figures/fig1_overview.png) |
| **Figure 2** | MiMiMo 架构与 5 种对比模型执行/共享拓扑 | p. 3 | §4 · [`fig2_variants.png`](figures/fig2_variants.png) |
| **Figure 3** | 700B SFT 下三种循环的 Loss 与 DeepSWE 对比 | p. 5 | §4 · [`fig3_sharing.png`](figures/fig3_sharing.png) |
| **Figure 4** | 24B 12 层继续预训练下三种循环的 Loss 差对比 | p. 5 | §4 · [`fig4_design12.png`](figures/fig4_design12.png) |
| **Figure 5** | 700B SFT 下 Expert-tied loop vs Depth upcycling | p. 6 | §6 · [`fig5_match.png`](figures/fig5_match.png) |
| **Figure 6** | 700B SFT 已见/未见样本剪刀差与重复次数分层增益 | p. 7 | §7.1 · [`fig6_marks.png`](figures/fig6_marks.png) |
| **Figure 7** | 24B 继续预训练循环反超 Upcycling 与专家权重漂移距离 | p. 8 | §7.2 · [`fig7_heavy.png`](figures/fig7_heavy.png) |
| **Figure 8** | 24B 从头预训练对比与三套实验终点验证 Loss 汇总 | p. 8 | §7.2 · [`fig8_scratch.png`](figures/fig8_scratch.png) |
| **Figure 9** | Agent 基准生成 Token、模型请求数与同题通过 Token | p. 9 | §8 · [`fig9_rollout.png`](figures/fig9_rollout.png) |
| **Figure A.1** | MiMiMo 69 层展开执行图与单层 Expert-tied 结构剖面 | p. 14 | §5 · [`figA1_arch_full.png`](figures/figA1_arch_full.png) |
| **Tables E.1–E.3** | 700B SFT、24B CPT、24B From-scratch 全检查点完整数值表 | p. 17–18 | §9（全量转录核验） |

### 关键一手引用

1. **主论文**：Boyi Zeng, Jianyu Wei, Bo Yang, Zekang Li, Shijie Cao, Zhouhan Lin, Fuli Luo. *Scaling Looped Language Models: Regularization and Efficiency in Depth*. [`arXiv:2612.13385v1`](https://arxiv.org/abs/2612.13385v1), Dec 2026.
2. **底座架构**：*HySparse2: Hybrid Sparse Attention with Two-Level KV Sharing*. `arXiv:2609.26368`, 2026.
3. **直接先驱与相关工作**：
   - *Universal YOCO for Efficient Depth Scaling* (`arXiv:2604.01220`)
   - *Tying the Loop — Tied Expert Layers in Mixture-of-Experts Language Models* (`arXiv:2606.16825`)
   - *How to Loop MoE: Flatten the Experts, Untie the Attention (Foil)* (`arXiv:2609.35751`)
   - *Loop the Loopies!* (`arXiv:2607.16051`) · *SMELT* (`arXiv:2609.01343`) · *UpLoop* (`arXiv:2610.25004`)
   - *Looping Deeper Without Growing the KV Cache (Looped CED)* (`arXiv:2611.13378`)
   - *Scaling Data-Constrained Language Models* (`arXiv:2305.16264`) · *mHC: Manifold-Constrained Hyper-Connections* (ICML 2026)

---

<p align="center"><a href="MiMiMo-Deep-Dive.en.md">Read the English version →</a> · <a href="../README.zh-CN.md">返回论文精读目录</a> · <a href="../../README.zh-CN.md">返回 Atlas 首页</a></p>
