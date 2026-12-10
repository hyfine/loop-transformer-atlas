<p align="center"><b>简体中文</b> · <a href="Looped-DeepSeek-V4.1-Deep-Dive.en.md">English</a> · <a href="../README.zh-CN.md">论文精读目录</a> · <a href="../../README.zh-CN.md">Loop Transformer Atlas 首页</a></p>

# Looped DeepSeek-V4.1 技术详解：把循环深度植入 552B 非对称 CED 架构的两种路线

> **文档定位**：本文基于全网公开技术博客、论文、源码与权重卡（截至 2026-12-08），结合本图谱 [《Loop Transformer 技术全景》](../../survey/Loop_Transformer_Survey_zh_illustrated.md) 的四层十三族体系（`F01–F13`）与六类方法视角（`A–F`），系统拆解如何将 **Recurrent Depth（循环深度）** 应用于 552B 参数的 **DeepSeek-V4.1-Flash** 模型，完整覆盖**底座结构约束、改了哪些层、数学与代码怎么改、如何低成本训练与高效推理、实测结果与审计边界**，以及与 GLM-5.4、SenseNova-Loop-9B、Dory1.0-4B、Ouro、MoLT 等代表模型的横向对比。

**快速导航：**
[1. 全网资料总览与两条技术路线](#overview) · [2. DeepSeek-V4.1-Flash 底座为何特殊](#base-arch) · [3. 路线 A：冻结 552B 底座的解码器中段 Loop 改造（v4.1）](#route-a) · [4. 路线 A 的单卡训练与两源嫁接](#route-a-train) · [5. 路线 A 的多引擎推理与性能优化](#route-a-infer) · [6. 路线 A 的实测结果与独立审计边界](#route-a-eval) · [7. 路线 B：编码器原生 Looped CED 与零轮次 KV 增长](#route-b) · [8. 路线 A vs 路线 B：为什么一者在解码器、一者在编码器？](#compare-ab) · [9. 放入 07_loop 体系：方法归类与全景横向对比](#taxonomy) · [10. 工程启发与参考资料](#references)

---

<a id="overview"></a>

## 1. 全网资料总览：围绕 Looped DeepSeek-V4.1 的两条正交路线

全网检索（论文、技术博客、GitHub 仓库、Hugging Face 权重卡与社区移植 PR）表明，“给 DeepSeek-V4.1 加 Loop”在 2026 年 11–12 月演化出了**两条目标与落点截然相反的工程/研究路线**，恰好共同验证了非对称 **Causal Encoder–Decoder（CED）** 架构引入循环深度的完整设计空间：

| 维度 | 路线 A：社区工程改造（`Looped DeepSeek-V4.1 v4.1`） | 路线 B：学术/系统协同原生设计（`Looped CED`） |
|---|---|---|
| **代表作者 / 机构** | Jason Titus（社区开源）及 `sushi` / `libosmos` / `TensorFold` 社区贡献者 | Jiaqi Leng、Minshen Zhang、Hao Zhang 等（UCSD / 清华 / 南京大学） |
| **首次公开时间** | 2026-12-01（`R5-A` 首版）→ 2026-12-04（`v4.1` 开源开放通道版）→ 2026-12-05 独立审计 | 2026-11-09（arXiv 预印本） |
| **核心形态** | **冻结 100% 原权重** + 仅训练 **~31.5M 参数（0.0057%）** 的即插即用循环适配器 | **从头预训练 + 服务系统协同**：循环编码器 + 随机深度诱导不动点 + 末轮 KV 共享 |
| **循环位置** | **解码器中段 12 层（`L24–L35`）**，尾段 `L36–37` 轻量适配，`L38–39` 保持冻结 | **编码器主体 18 层（`L2–L19`）**，覆盖全部 3 个编码器全局 KV 源层（`L2/L8/L14`） |
| **解决的核心问题** | 单卡 `<$50` 极低成本改造 552B 旗舰推理模型；缩短思考链；救活端侧 `1.75-bit` Mac 推理 | 彻底消除多轮循环导致的全局 KV 线性膨胀（`T=8` 下单 token 全局 KV 降 `36.8×`） |
| **一手资料** | [技术博客](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) · [HF 权重](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) · [Eval Kit](https://github.com/jasontitus/dsv41-loop-eval) · [Trainer & vLLM 插件](https://github.com/jasontitus/mlx-stq-trainer) · [审计报告](https://github.com/jasontitus/mlx-stq-trainer/blob/main/docs/REVIEW_2026-12-05.md) | [arXiv:2611.13378](https://arxiv.org/abs/2611.13378)（*Looping Deeper Without Growing the KV Cache*） |
| **开源推理生态** | `vLLM`（CUDA Graph 插件）、Apple Silicon `sushi`（[PR #280](https://github.com/beamivalice/sushi/pull/280)）、AMD Strix Halo `libosmos`、2× DGX Spark `TensorFold` | `SGLang`（`sglang ced loop` 插件，在 `4×GB200 TP4` 与 `8×H200 TP8` 实测服务吞吐） |

> **阅读口径提示**：这两项工作的证据性质不同。**路线 A** 发布了可在真实 552B `DeepSeek-V4.1-Flash-1017` 权重上运行的开源适配器、多引擎代码与端到端编程/量化基准，但 64k 全精度 6 组对比样本量仅 `n=53`，部分差异在统计噪声内；**路线 B** 的语言建模质量与长上下文扩展消融在 90M–340M 稠密 CED 模型上完成，552B DeepSeek-V4.1-Flash 上的 8 轮实验测的是**服务成本、显存并发与吞吐**（使用未经过循环预训练的原权重或虚拟权重），而非 552B 预训练质量。下文会严格区分两类证据。

---

<a id="base-arch"></a>

## 2. 先懂底座：DeepSeek-V4.1-Flash（552B）的 40 层结构为何决定“怎么加 Loop”

要把 Loop 接到一个已有的 552B 旗舰模型上，不能像标准稠密 Transformer 那样随便挑中间几层重复执行。**DeepSeek-V4.1-Flash**（[arXiv:2609.19969](https://huggingface.co/papers/2609.19969)，权重 `deepseek-ai/DeepSeek-V4.1-Flash-1017`）是一套高度非对称的系统协同设计架构，其 **40 层主干（`L0–L39`，`D=5120`，552B 总参 / 解码激活 16B / 预填充激活 8B，384 选 6 路由专家 + 共享专家）** 包含五个直接约束循环接入的结构特征：

1. **非对称因果编码器–解码器（CED）与全局 KV 源分布**：
   - **编码器（`L0–L19`）**：`L0–L1` 仅使用 128-token 局部滑窗注意力（SWA）；`L2`、`L8`、`L14` 是 3 个 **CSA2 Full（压缩率 2）** 全局 KV 源层，分别服务于 `L2–7`、`L8–13`、`L14–19` 三个共享组，合计贡献 $3 \times \tfrac{1}{2} = 1.5$ 份压缩全局 KV/token。
   - **编解码边界（`L20`）**：`L20` 是第 4 个 **CSA2 Full（压缩率 1）** 全局 KV 源层，将编码器最终输出投影为唯一一份共享的 **Decoder Global KV**（含主压缩潜向量 `main KV`、`index K` 与分层稀疏候选池），供下游全部解码器层 `L21–L39` 读取。
   - **解码器（`L21–L39`）**：全部为**比率 1 的全局 KV 消费者**（`is_kv_source=False`）——**只读 `L20` 的全局 KV，绝不产生新的全局 KV**！每层仅维护各自的 128-token 本地 SWA 环形缓存；其中 **`L24`、`L28`、`L32`、`L36`** 为 **CSA2 Reindex** 层，会基于本层更新后的查询向量 `Q` 重新在 `L20` 的 `index K` 上检索 Top-K 稀疏注意力位置，其余层复用最近的 Top-K。
   - 借助上述设计，全模型单 token 常驻全局 KV 仅 `2.5` 份压缩条目（理论 FP4 约 `890 B/token`，SGLang FP8+BF16 RoPE+FP4 索引实测 `1,630 B/token`），且 **Prefill 阶段可完全跳过 `L21–L39`（仅最后 128 token 补填 SWA）**。
2. **单遍流形约束超连接（Single-Pass mHC，4 流残差公路）**：
   - 隐状态不再是 `[T, D]`，而是 4 路并行残差流 `[T, hc=4, D=5120]`。
   - 注意力子层与 FFN 子层通过 Sinkhorn 20 次归一化约束的 `4×4` 混合矩阵交换信息；且存在**延迟 `pre_mix` 传递**（本层 FFN 的 `mhc_post` 与下一层的 `mhc_pre` 融合为 `mhc_shifted_post_pre`）。这意味着**在任意层边界插入循环跳转时，必须显式物化 4 路状态并对齐 `pre_mix`**，否则数值会直接错位。
3. **Engram 外部 n-gram 查表记忆（`L1` 与 `L14`）**：
   - 仅位于 `L1` 与 `L14` 进入 Block 之前，总表约 `189 GiB`（通常卸载至 CPU RAM 或 NVMe SSD）。如果在编码器循环中经过 `L14`，需区分“只查一次表”与“每轮跑门控”；如果把循环放在 `L24–35`，则完全避开 Engram 查表。
4. **DSpark 3 层原生投机草稿器（`L40–L42`）**：
   - 读取主干 **`L37`、`L38`、`L39` 入口处** 4 路 mHC 的算术均值 `h.mean(dim=2)` 来草拟未来 token。因此，**是否改动 `L38–L39` 直接决定能否零成本保留官方 DSpark 投机加速**。

### 总体架构对照图：同一 40 层底座上的两种 Loop 落点

![DeepSeek-V4.1-Flash 40 层非对称 CED 底座与两条正交循环路线架构对照图](figures/deepseek_v41_two_routes.svg)
> **图源与读图指南**：本图谱专题绘制（[`figures/deepseek_v41_two_routes.svg`](figures/deepseek_v41_two_routes.svg)，综合 DeepSeek-V4.1-Flash `arXiv:2609.19969`、路线 A `v41-000060` 与路线 B `Looped CED` `arXiv:2611.13378`）。左侧为 40 层底座结构，中间为路线 A（冻结底座、解码器中段 `L24–35` 适配器与 `LoopCD-Hidden`），右侧为路线 B（编码器 `L2–19` 循环与末轮 KV 共享）。


```mermaid
flowchart TB
    subgraph Base["DeepSeek-V4.1-Flash 40 层非对称 CED 底座（552B MoE · 4-Stream mHC）"]
        direction TB
        E0["L0–L1 · SWA-Only<br/>(L1 含 Engram)"] --> E1["L2–L19 · Encoder 18 层<br/>CSA2 Full KV 源: L2 / L8 / L14 (ratio=2)<br/>(L14 含 Engram)"]
        E1 --> B20["L20 · Encoder-Decoder 边界<br/>CSA2 Full (ratio=1) 产生唯一 Decoder 全局 KV + 候选池"]
        B20 --> D1["L21–L23 · Decoder 前段<br/>只读 L20 全局 KV + 128-tok SWA"]
        D1 --> D2["L24–L35 · Decoder 中段 12 层<br/>CSA2 Reindex: L24 / L28 / L32 (重选 Top-K)<br/>只读 L20 全局 KV + 128-tok SWA"]
        D2 --> D3["L36–L37 · Decoder 后段前两层<br/>(L36 CSA2 Reindex · L37 DSpark Tap 1)"]
        D3 --> D4["L38–L39 · 读出保护层<br/>(L38/L39 DSpark Tap 2/3) → LM Head"]
    end

    subgraph RouteA["路线 A：Jason Titus v4.1（冻结底座 · 解码器中段 Loop）"]
        direction TB
        A1["L0–L23 完全冻结<br/>单遍执行 → 产出 4-Stream 锚点 a & pre_23"]
        A2["WorkspaceEntry 门控入口<br/>(stream-tied convex gs + 低秩残差)"]
        A3["L24–L35 循环 T=2/3 遍<br/>p=0 零 LoRA (与原模型逐 bit 一致)<br/>p≥1 启用 Core LoRA (rank=16) + 独立 128-tok SWA<br/>L24/28/32 每遍重选 L20 全局 Top-K"]
        A4["可选 LoopCD-Hidden (ω=0.3)<br/>s_final + ω(s_final - s_ref) + RMS 匹配"]
        A5["Coda L36–L37 (Coda LoRA)<br/>L38–L39 + LM Head 完全冻结 (保 DSpark & 停机)"]
        A1 --> A2 --> A3
        A3 -- "回边 s_{p-1} (p < T)" --> A2
        A3 --> A4 --> A5
    end

    subgraph RouteB["路线 B：Looped CED 2611.13378（原生训练 · 编码器 Loop）"]
        direction TB
        R1["L0–L1 Prelude<br/>单遍执行"]
        R2["L2–L19 循环 T=4/8 遍<br/>每轮迭代精炼 L2/L8/L14 全局 KV 源<br/>随机深度训练诱导不动点收敛"]
        R3["Last-Round KV Sharing<br/>仅保留末轮 KV → 零轮次 KV 增长 (36.8× 缩减)"]
        R4["L20 投影最终 Decoder 全局 KV<br/>L21–L39 不循环 (Prefill 仍跳过 Decoder)"]
        R1 --> R2
        R2 -- "T 轮迭代精炼全局 KV" --> R2
        R2 --> R3 --> R4
    end

    D2 -. "路线 A 挂载点<br/>(仅 31.5M 外部参数)" .-> RouteA
    E1 -. "路线 B 挂载点<br/>(共享物理权重 · 虚拟调度)" .-> RouteB
```

---

<a id="route-a"></a>

## 3. 路线 A 详解：如何把 Loop 改造成 DeepSeek-V4.1 的即插即用模块（`v4.1`）

Jason Titus 的 `Looped DeepSeek-V4.1`（最新推荐版为 **`v41-000060` / Open-Channel `v4.1`**，取代早期 `R5-A@300`）的核心设计原则非常克制：**100% 冻结 552B 底座权重**，仅增加 **~31.48M 可训练参数（`0.0057%` of 552B，约 `66 MB` BF16 / `126 MiB` FP32，428 个张量）**，实现 `T=1` 与原模型**逐 bit 等价**、`T=2/3` 迭代精炼且不膨胀全局 KV。

### 3.1 改了哪些 Layer？每一层承担什么角色？

| 层范围 | 层数 | 在 `v41-000060` 中的角色 | 是否修改 / 加 LoRA | 执行次数 | 关键工程原因 |
|---|---:|---|---|---:|---|
| **`L0–L20`** | 21 | **Frozen Encoder（冻结编码器）** | 否（100% 冻结） | 1 | 生成全模型唯一的全局压缩 KV 与 `index K`；训练时离线预计算 Boundary-20 隐状态（`40 KB/token`），省去 50%+ 前向计算 |
| **`L21–L23`** | 3 | **Frozen Prelude（冻结前段）** | 否（100% 冻结） | 1 | 在 `L23` 出口关闭 `defer_finalize`，物化 4 路 mHC 锚点 `(anchor_h, anchor_pre)` |
| **`L24–L35`** | 12 | **Recurrent Core（循环核心块）** | **是**：仅 `p ≥ 1` 启用 Core LoRA（`rank=16, scale=2.0`） | **`T` 次**（默认 2 或 3） | ① 纯全局 KV 消费者，重跑零全局 KV 增长；② 含 **`L24/L28/L32` 三个 CSA2 Reindex 组**，每轮基于新隐状态**重选 `L20` 的 Top-512 稀疏上下文**；③ `p=0` 零 LoRA 保证与原模型逐 bit 一致 |
| **`L36–L37`** | 2 | **Adapted Coda（适配尾段）** | **是**：仅 `T > 1` 启用 Coda LoRA（`rank=16, scale=2.0`） | 1 | 吸收循环后隐状态的分布偏移；`L36` 同时是最后一个 CSA2 Reindex 层 |
| **`L38–L39` + `LM Head`** | 2 + Head | **Frozen Readout（冻结读出保护层）** | **否（`v4.1` 关键改进！）** | 1 | 旧版 `R5-A` 曾适配 `L36–L39`，导致低 bit 量化下 `<think>` 不闭合死循环（[`#3`](https://github.com/jasontitus/dsv41-loop-eval/issues/3)）；`v4.1` 冻结 `L38–39` 后不仅将死循环降至 `0/37`，还完整保住了官方 `DSpark`（读取 `L37–39`）的 **`1.50×–1.58×`** 投机加速 |

> **为什么早期曾试过 `L28–35`（8 层）后来定型为 `L24–35`（12 层）？**
> 在 `docs/LOOP_B20.md` 早期设计中，作者曾以 `L28–35`（2 个 Reindex 组）配合 B20 LoRA 试验；在进入 Stem 模式（`L0–23` 全冻结）后，扩展为 `L24–35`（3 个 Reindex 组，占解码器主体 `12/19`、全网 `12/40 = 30%`，深度分数 `0.60–0.88`），每多一轮仅增加 `+30%` 主干层执行（`40 → 52 → 64` 层），同时给了循环核心足够深的非线性精炼容量。

### 3.2 具体怎么改？三大核心组件与精确数学公式

#### 组件一：`WorkspaceEntry`（4-Stream mHC 跨轮状态融合入口）

在进入第 `p ≥ 1` 轮循环 core（`L24`）之前，不能直接把上一轮 `L35` 的输出 `s_{p-1}` 粗暴塞回 `L24`（否则会导致特征漂移与分布外崩溃）。路线 A 在 4 条 mHC 残差流 `[T, hc=4, D=5120]` 上逐流执行 `WorkspaceEntry`（内部全程 `FP32` 计算，末尾一次性舍入回 `BF16`，$\varepsilon = 10^{-6}$）：

$$
\text{rms}(u) = \sqrt{\frac{1}{D}\sum_{i=1}^{D} u_i^2 + 10^{-6}}, \qquad
n_s = \frac{s_{p-1}}{\text{rms}(s_{p-1})}, \qquad
n_a = \frac{a}{\text{rms}(a)}
$$

$$
\hat{s} = n_s \cdot \frac{\text{rms}(a)}{\text{rms}(n_s)}, \qquad
\Delta = \bigl(\text{concat}[n_s, n_a] \, A_p\bigr) B_p
$$

$$
x_p = a + \tanh(g_{s,p}) \odot (\hat{s} - a) + g_{m,p} \odot \Delta
$$

其中：
- $a \in \mathbb{R}^{T \times 4 \times 5120}$ 是冻结前段 `L23` 输出的原始 4 流锚点，`pre_lag` 在每一轮入口都固定复用 `L23` 留下的 `anchor_pre`。
- $A_p \in \mathbb{R}^{10240 \times 128}$、$B_p \in \mathbb{R}^{128 \times 5120}$（`entry_rank=128`），单轮参数量 `2.01M`；训练 `passes=3` 时存 `p=1, p=2` 两套入口（共 `4.01M` 参数）；推理若外推到 `p ≥ 3` 则自动复用最后一套入口（`slot = min(p, trained_passes - 1)`）。
- **零初始化与恒等保证**：$g_s, g_m \in \mathbb{R}^{4 \times 5120}$ 初始全 0。推理时预先算出布尔标志 `is_zero`（无 GPU→CPU 同步），若全 0 直接短路返回 $a$；因此第 0 步时 $T=2$ 与原模型逐 bit 等价，且 $\partial \mathcal{L} / \partial g_s \neq 0$ 可直接起训。
- **`v4.1` 关键修复——打开关闭的 mHC 通道**：
  - 早期 `R5-A@300` 的 `tanh(gs)` 平均幅值仅停留在 **`0.6%`**（近乎闭合，主要靠 LoRA 改写而非状态接力）。
  - `v4.1` 采用 **Stream-Tied Convex Gate**（`--tie-stream-gates`：每条 mHC 流共享标量门并限制 $g_s \ge 0$ 凸组合）+ 双源热启动（`--warmstart-entry-min-gs 0.05`），将跨轮状态传递率提升超 **11×**：`p1` 达 **`6.90%` 均值 / `10.68%` 峰值**，`p2` 达 **`3.72%` 均值 / `5.65%` 峰值**。
  - 注：经查证公开 `loop.json`，DeepSeek `v41-000060` 中 `delta_rms_match` 为 **`false`**（即 $g_m \odot \Delta$ 形式，未启用 Qwen v4 上的 `tanh(gm) * rms_match(delta, a)` 变体）。

#### 组件二：8 位点 Stem LoRA（只改注意力和共享专家，不动 384 个路由专家）

为了在 552B MoE 上既提供轮次特化表达力、又不触碰庞大的 384 路由专家表，`v4.1` 在每个适配层（Core `L24–35` 12 层 + Coda `L36–37` 2 层 = 14 层）仅对 **8 类线性位点（共 30 个矩阵/层，rank=16，scale=2.0）** 挂载 LoRA：

| 模块 | LoRA 目标位点 | 输入 → 输出维度 | 说明 |
|---|---|---|---|
| **MLA 注意力投影** | `wq_a`、`wkv`、`wq_b` | `5120→1280`、`5120→512`、`1280→32768` | 改变查询/本地滑窗键值的投影方向，直接驱动 `L24/28/32/36` 重新检索 `L20` 全局稀疏上下文 |
| **分组注意力输出** | `wo_a`（`g0..g7` 8 组）、`wo_b` | `8×(4096→1024)`、`8192→5120` | 调整多头注意力聚合后的写回残差方向 |
| **共享专家 FFN** | `shared_experts.{w1, w3, w2}` | `5120→2304`、`5120→2304`、`2304→5120` | 每次激活必经的稠密通道；**384 个路由专家 100% 冻结**，极大降低显存与过拟合风险 |

- **单层 LoRA 参数量**：`1,961,984`（约 `1.96M`）。
- **总参数核对**：
  - `v41-000060`（2 个 Entry + 14 层 LoRA = **428 个张量**）：`4.01M + 14 × 1.96M = 31.48M`（`0.0057%` of `552B`，约 `63 MB` BF16 / `126 MiB` FP32）。
  - 旧版 `R5-A`（2 个 Entry + 16 层 LoRA = **488 个张量**）：`4.01M + 16 × 1.96M = 35.41M`（`0.0064%` of `552B`）。

#### 组件三：逐轮隔离的 128-token SWA 缓存 + 边界 `mHC` 物化

- **为什么不能多轮共用同一个 SWA 缓存？** 如果第 2 轮直接写入第 1 轮的 `DeepseekV4SWACache`，会污染第 1 轮的历史滑窗状态。路线 A 借鉴了 vLLM 中 `Inkling-2-Mini` 的做法：为 `L24–35` 的每一轮 `p ≥ 1` 分配独立的 128-token `DeepseekV4SWACache`（`prefix.swa_cache.pass{p}`）。因为窗口仅 128 token，12 层额外一轮每并发序列仅增加 **`~0.8 MB`** 显存，几乎免费！
- **CSA2 稀疏索引动态重选**：`L24, L28, L32` 在每一轮 `p ≥ 1` 用更新后的 `qr` **重新运行 Indexer** 覆盖临时 `topk_indices_buffer`，从而让模型在第二、三轮“用更成熟的思考去重读长上下文中的不同片段”（与 GLM-5.4 复用首轮索引形成鲜明对比）。
- **mHC 延迟融合处理**：在 `L23` 和 `L35` 关闭 `defer_finalize`，显式执行 `mhc_post_tilelang` 物化 4 流隐状态，并显式携带 `pre_mix` 跨边界传递。

### 路线 A 详细前向与状态流转图

```mermaid
flowchart LR
    X["Token Embedding<br/>+ Engram (L1, L14)"] --> ENC["Frozen L0–L20<br/>写全局 KV (L2/8/14/20)<br/>L20 产出共享 Decoder KV"]
    ENC --> PRE["Frozen Prelude L21–L23<br/>关闭 L23 defer_finalize<br/>物化 4-Stream mHC 锚点<br/>(a, anchor_pre)"]

    PRE --> P0["Pass 0: L24–L35<br/>零 LoRA (与原模型逐 bit 一致)<br/>写 SWA_pass0 · Reindex Top-K"]
    P0 -- "s_0" --> WE1["WorkspaceEntry p=1<br/>x_1 = a + tanh(gs_1)(ŝ_0 - a) + gm_1·Δ_1<br/>(pre_lag = anchor_pre)"]
    PRE -. "锚点 a, anchor_pre" .-> WE1

    WE1 --> P1["Pass 1: L24–L35<br/>启用 Core LoRA (rank=16)<br/>写独立 SWA_pass1 · 重跑 L24/28/32 Indexer"]
    P1 -- "s_1" --> WE2["WorkspaceEntry p=2<br/>(T=3 时执行)"]
    PRE -. "锚点 a, anchor_pre" .-> WE2
    WE2 --> P2["Pass 2: L24–L35<br/>共享 Core LoRA<br/>写独立 SWA_pass2 · 重跑 Indexer"]

    P1 -. "s_{T-2} (ref)" .-> CD
    P2 -- "s_{T-1} (final)" --> CD["可选 LoopCD-Hidden (ω=0.3)<br/>pushed = s_f + ω(s_f - s_ref)<br/>per-(tok,stream) RMS 匹配回 s_f"]

    CD --> CODA["Coda L36–L37<br/>启用 Coda LoRA (T>1)<br/>L36 最后一次 Reindex"]
    CODA --> READ["Frozen L38–L39 + LM Head<br/>保护 </think> 终结分布<br/>兼容官方 DSpark (L37–39)"]
```

---

<a id="route-a-train"></a>

## 4. 路线 A 怎么训练？单卡 `<$50` 撬动 552B MoE 的工程与算法配方

如何在**单张 GPU / 单台 Apple Silicon Mac** 上训练一个 552B 模型的循环适配器？Jason Titus 的 `mlx-stq-trainer` 给出了一套非常巧妙的“系统降维 + 目标塑形”组合拳：

### 4.1 单卡 `<$50` 的三大系统降维技巧

1. **Boundary-20 状态离线预计算**：由于 `L0–L20` 在 Stem 模式下 100% 冻结且单遍运行，训练前只需离线跑一次 `L0–L20`，将每条训练样本在 `L20` 边界的压缩输出与状态缓存到磁盘（约 `40 KB/token`）。实际训练只跑 `L21–L39`，彻底免去了编码器和 Engram 查表的反复计算。
2. **MXFP4 路由专家流式融合算子**：384 个路由专家全部冻结，使用官方 `MXFP4` 权重并通过 MLX 的融合 4-bit 算子 `mx.gather_qmm` 流式执行（相比常规路径加速 **`95×`**），实现单卡低内存反传（整套 300 步 `R5-A` 仅花费约 `$44`，60 步 `v4.1` 开放通道嫁接仅花费约 `$22`）。
3. **Detached Chunked-Head + 反向前即时释放参考缓存（省 `15%–25%` 峰值显存）**：
   - 在 `T=3` 下同时计算 Dual Progressive Margin 和 Teacher KL 时，若直接对总标量调用 `loss.backward()`，反向传播进入 Coda 瞬间会同时滞留 Pass-1、Pass-2、Pass-3 隐状态和全词表 `[B, S, V]` logits，极易在 `24k` 长推理链上 OOM。
   - 解决方案：Pass 0 跑完立即在 `no_grad` 下分块算出 `L_d1` 与 Top-128 Teacher log-probs（`int32` 索引），随即 **`del h_coda_d1`**；Pass `T-1` 同理算完 `L_prev` 立即释放；Pass `T` 按 `chunk_size=512` 逐块反传构造 `grad_h_final`，跳过纯 prompt 块，再一次性 `h_final.backward(grad_h_final)` 穿过 Coda 和 `T` 轮 Core。

### 4.2 关键训练目标与 `v4.1` 两源嫁接配方（`V41_RECIPE.md`）

`v41-000060` 并非从随机初始化一步到位，而是**两源嫁接（Two-Donor Graft）**后精调 **60 步**的产物：
- **LoRA 供体**：从 `r5a-000300`（300 步 MXFP4 训练）加载 `L24–35` Core LoRA 与 `L36–37` Coda LoRA，**显式丢弃并冻结 `L38–39`**（`--coda-lora-layers 2`）。
- **Entry 供体**：从 `v4_clean180/step-000045`（Phase-A 纯净开放通道训练）加载已对齐的 `WorkspaceEntry`，并在加载时将 `gs` 下限钳位到 `0.05`（`--warmstart-entry-min-gs 0.05`），避免从零门控重新卡死。

**核心损失与正则化设计（解决“门控闭合”与“伪循环捷径”的四大手段）**：

| 训练机制 | `v41-000060` 配置 | 解决什么问题 |
|---|---|---|
| **Dual Progressive Margin（双渐进间隔损失）** | `prog_margin_w=1.0`，`m_d1=0.05`，`m_prev=0.025`；**65% 步数训 `T=3`**，35% 训 `T=2`（`pass_tokens=24576`） | 同时要求末轮 NLL 优于 `T=1` 基线和上一轮 `T-1`（$\bar{L}_T \le \text{sg}(\bar{L}_{d=1}) - 0.05$ 且 $\bar{L}_T \le \text{sg}(\bar{L}_{T-1}) - 0.025$），迫使 $(s_2 - s_1)$ 形成干净的单调精炼方向，进而激活推理期 `LoopCD` |
| **Teacher KL 锚定** | `lam_kl=0.1`，`kl_topk=128`，全样本生效（`25%` 保留数据） | Pass 0（零 LoRA）经冻结 Coda 免费给出原模型精确分布作为教师，防止小样本微调破坏 552B 原有通用能力 |
| **Partial-Span Anchor Dropout** | `anchor_dropout=0.35`（半跨度遮蔽锚点） | 在随机 token 片段上强制 $g_{s,\text{eff}}=1.0$，切断直接透传锚点 $a$ 的捷径，迫使 Core 真正读取上一轮状态 $s_{p-1}$，同时在未遮蔽片段保留 $g_s$ 的可微梯度 |
| **CoT Clause Elision（思维链片段删减）** | `cot_elision_prob=0.35`，`cot_elision_frac=0.20` | 遮蔽部分 `<think>` 文本中的锚点信息，倒逼模型用内部循环状态补齐隐式推理，直接带来推理期输出变短的效应 |
| **分组学习率** | `lr=2e-4`，`gate_lr_mult=25×`，`gm_lr_mult=12×`，`lora_lr=1.5e-5` | 用极高的门控学习率迅速打开 `mHC` 状态通道，同时用极低的 LoRA 学习率保住原模型表征，防止 LoRA 抢走梯度 |

> **工程踩坑提醒**：代码审计文档（`docs/LOOP_VRAM_AND_VLLM_CUDAGRAPH_OPTIMIZATIONS.md`）指出一个隐蔽 Bug——若对 Progressive Margin 做**未过滤的逐 token `relu(nll_T - nll_ref + m)`**，由于约 70%–85% 的简单语法 token 本身 `nll_ref < m`，hinge 项永远无法关闭，会把简单 token 的梯度永久放大 `1 + 2w` 倍导致熵坍缩！必须在**序列均值级**评估 hinge，或在逐 token 模式下严格屏蔽高置信度 token（`nll_ref > max(0.10, m + 0.05)`）。

### 路线 A 训练数据流与显存回收流程图

```mermaid
flowchart TB
    D["训练样本 (最高 24k tokens)"] --> B20["离线预计算 Frozen L0–L20<br/>缓存 Boundary-20 状态 (40 KB/tok)"]
    B20 --> P0["Pass 0 (L21–35 零 LoRA)<br/>+ 冻结 Coda 免费计算 Teacher:<br/>L_d1 & Top-128 KL LogProbs → 立即释放 h_coda_d1"]

    P0 --> P1["Pass 1 (Entry p=1 + Core LoRA)<br/>施加 Partial Anchor Dropout (35%)<br/>& CoT Clause Elision (20% span)<br/>算完 L_prev → 立即释放 h_coda_prev"]
    P1 --> P2["Pass 2 (Entry p=2 + Core LoRA, 65% 步数跑 T=3)<br/>→ Coda LoRA (L36–37) → Frozen L38–39"]

    P2 --> LOSS["Detached Chunked-Head (chunk=512)<br/>1. 主 CE + Dual Progressive Margin (m1=0.05, m2=0.025)<br/>2. Top-128 Teacher KL (λ=0.1)<br/>逐块反传写入 grad_h_final → 释放 Head 缓存"]
    LOSS --> BWD["h_final.backward(grad_h_final)<br/>人工层主序 BPTT 穿过 L37..36 & T 轮 L35..24<br/>冻结 384 路由专家经 MLX mx.gather_qmm 4-bit 流式计算"]
    BWD --> OPT["分组 Adam 更新 (仅 31.5M 参数)<br/>gs: 25× lr · gm: 12× lr · LoRA: 1.5e-5"]
```

---

<a id="route-a-infer"></a>

## 5. 路线 A 怎么推理？`LoopCD-Hidden`、`vLLM` CUDA Graph 与端侧 1.75-bit 救场

### 5.1 推理期零成本增强：`LoopCD-Hidden`（隐状态跨轮对比外推）

路线 A 在推理阶段引入了来自 Apple 论文 **LoopCD**（*Decoding Looped Transformers Better for (Almost) Free*，[arXiv:2610.02185](https://arxiv.org/abs/2610.02185)）的 **`LoopCD-Hidden`** 机制：在最后一遍 Core（`L35`）输出后、进入 Coda（`L36`）之前，直接在 4 路 mHC 隐状态空间做对比外推，并按 `(token, stream)` 匹配回原始 RMS 范数：

$$
s_{\text{pushed}} = s_{T-1} + \omega \cdot \bigl(s_{T-1} - s_{\text{ref}}\bigr), \qquad
s_{\text{out}} = s_{\text{pushed}} \cdot \frac{\text{rms}(s_{T-1})}{\text{rms}(s_{\text{pushed}})}
$$

- `ref` 可选 `prev`（$s_{T-2}$，默认推荐）或 `first`（$s_0$），强度通常取 $\omega = 0.3$。
- **为什么用 Hidden 版而不是 Logit 版？** Logit 版需要把参考轮状态也跑一遍 Coda + 词表头投影；`LoopCD-Hidden` 发生在 `L36` 之前，**零额外前向层、零额外词表投影、零额外 KV 显存**。
- **核心价值**：在 `v4.1` 的 `T=3` 上把精炼方向再推一步；更重要的是，在 `1.75-bit` 极致量化的本地 Mac 上，能显著抵消长思考链中的量化累积漂移。

### 5.2 消除 `vLLM` 性能悬崖：`FULL_DECODE_ONLY` CUDA Graphs + 融合 BF16 LoRA

早期循环模型在 `vLLM` 中常被迫开启 `--enforce-eager`，导致单路解码跌至 `~5.7 tok/s`。`vllm_loop`（零 Fork 插件 `dsv41_loop`）通过三项系统改造彻底解锁了高速服务：

1. **绕过 TorchDynamo，直接捕获 Full Decode CUDA Graphs**：
   - 根因：TorchDynamo（`mode > 0`）无法追踪动态切换 `swa_cache_layer` 的 Python 变更，导致频繁 graph break。
   - 解法：在 `__init__` 阶段静态实例化所有 `pass_swa_caches` 并自动注册到 `static_forward_context`，预计算零门控标志消除 `forward` 内 CPU 同步，关闭 `PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True`，传入 `--compilation-config '{"mode":0,"cudagraph_mode":"FULL_DECODE_ONLY"}'` 和 `--no-swa-bounded-replay`。
   - **实测加速（4× RTX PRO 6000 Blackwell 96GB）**：
     - 对比旧 `--enforce-eager` 插件：`batch=1, T=2` 从 **`5.7 → 57.6 tok/s`（`10.1×`）**；`c=36` 并发从 **`126.1 → 506.6 tok/s`（`4.0×`）**（`T=3 + LoopCD` 亦达 `378.6 tok/s`，`3.0×`）。
     - 对比同机 Stock `vLLM`（`T=1` 开 CUDA Graph：`760.4 tok/s @ c=36`）：`T=2`（52 层）保持 **`67%`** 单 token 速度，`T=3`（64 层）保持 **`50%`**；在 `4× H200` 上批量解码达 **`685–1,136 tok/s`**。
2. **融合 BF16 Tensor-Core `addmm` LoRA 算子（`52 → 13` kernels/层）**：
   - 将加载时的 `scale` 预先在 `FP32` 折入 `B` 矩阵后转 `BF16`（与 FP32 逐位一致率 `98.9%`），把 `(wq_a, wkv)` 和 `(w1, w3)` 拼接为块对角双矩阵，通过 2 个 cuBLASLt `mm + addmm` kernel 完成，彻底消除 `.clone()` 和 `FP32` 转换开销。
3. **跨引擎生态与 `DSpark` 兼容**：
   - 适配器以统一的 `sushi-dsv41-loop-v1` 格式（`loop.json` + `entry.safetensors` + `core/` + `coda/`）分发，一套权重已被直接跑在 **4 大引擎**上：
     - **NVIDIA CUDA**：`vLLM >= 0.34.1rc1` + `dsv41_loop`（需 `4× ≥94 GB` 或 `8× 80 GB`；`4× H100 80GB` 因 Hopper 缺乏原生 MXFP8 Tensor Core 导致加载反量化后超出 79.18 GiB 显存约 240 MiB）。
     - **Apple Silicon（48–512 GB Mac）**：`@beamivalice/sushi`（[PR #280](https://github.com/beamivalice/sushi/pull/280)）+ `STQ-1.75bpw` / `STQ-2.7bpw` 权重包（NVMe 流式读取专家与 189 GiB Engram，M5 Max 上约 `~22–24 tok/s`）。
     - **AMD Strix Halo（128 GB）**：`@aiordanescu/libosmos`（`osmos-evo-1017` ~2-bit 包），实测 `v41-000060` 兼容原生 `DSpark` 投机解码，**`T=2` 从 `11.3 → 16.9 tok/s`（`1.50×`，`1.67` accepted/round）**，**`T=3` 从 `8.6 → 13.6 tok/s`（`1.58×`）**，输出逐 bit 一致！
     - **2× NVIDIA DGX Spark（2×128 GB）**：`@Mikehutu` 维护的 `TensorFold`（EXL3 `2.9-bpw`，ConnectX-7 RoCE TP=2，约 `48–52 tok/s`）。

---

<a id="route-a-eval"></a>

## 6. 路线 A 添加 Loop 的结果：亮眼收益与独立审计边界

### 6.1 亮点一：全精度 `vLLM` 6 组受控消融（`LiveCodeBench v6`，`lcb53` = 45 Hard + 8 Med）

作者在 12 月 4 日更新中补齐了关键对照组——**`1-Pass Same-LoRA`**（同样权重但只跑 1 遍，排查“纯 LoRA 捷径”）与 **`Anchor-Only T=2`**（跑 2 遍但把 $g_s$ 和读状态半边置零，排查“纯多算力效应”），结果如下（`--effort high`, `temp=1.0`, `top_p=1.0`, `seed=42`）：

| 测试组（Full-Precision `vLLM`） | `lcb53` (32k) | `hard45` (32k) | **`lcb53` (64k)** | **`hard45` (64k)** | **`hard20_disjoint` (64k)** | **Mean / Median Tokens (64k)** |
|---|---:|---:|---:|---:|---:|---:|
| **1. Stock Base (`T=1`, 无 LoRA)** | `79.2%` (42/53) | `75.6%` (34/45) | `88.7%` (47/53) | `86.7%` (39/45) | `80.0%` (16/20) | `18,121` / `16,413` |
| **2. `1-Pass Same-LoRA` (`T=1`, `v4.1` LoRA 开)** | `75.5%` (40/53) | `71.1%` (32/45) | `84.9%` (45/53) | `82.2%` (37/45) | `80.0%` (16/20) | `14,852` / `10,752` |
| **3. `Anchor-Only` (`T=2`, `gs=0`, 断开状态回边)** | `77.4%` (41/53) | `73.3%` (33/45) | `83.0%` (44/53) | `80.0%` (36/45) | `80.0%` (16/20) | `15,416` / `12,030` |
| **4. 旧版 `R5-A@300` (`T=2`)** | `79.2%` (42/53) | `75.6%` (34/45) | `81.1%` (43/53) | `77.8%` (35/45) | `80.0%` (16/20) | `14,086` / `11,434` |
| **5. `v4.1` (`v41-000060`, `T=2, ω=0.0`)** | `81.1%` (43/53) | `77.8%` (35/45) | `86.8%` (46/53) | `84.4%` (38/45) | `85.0%` (17/20) | `14,350` / `12,195` |
| **6. `v4.1` (`v41-000060`, `T=3 + LoopCD ω=0.3`)** | **`84.9%` (45/53)** | **`82.2%` (37/45)** | **`90.6%` (48/53)** | **`88.9%` (40/45)** | **`90.0%` (18/20)** | **`14,014` / `10,282` (`-37.4%` 中位数)** |

**因果验证亮点**：
- **同一组权重严格随深度单调提升**：固定 `v4.1` 权重，`T=1 → T=2 → T=3+LoopCD` 在 32k 下依次为 **`75.5% → 81.1% → 84.9%`**，在 64k 下依次为 **`84.9% → 86.8% → 90.6%`**。
- **跨轮状态传递的净收益**：切断 `mHC` 状态回边（`Anchor-Only T=2`）在 32k 和 64k 均掉到 Stock 以下（`77.4%` / `83.0%`）；打开状态通道后回升 **`+7.5 ~ +7.6 pts`**。

### 6.2 亮点二：把 `1.75-bit` 本地 Mac 推理从崩塌救回云端全精度水平

将 552B 路由专家压缩 `9.1×` 到 `1.75 bpw`（`STQ-1.75bpw`，约 `111 GB` 专家）时，中等题尚可维持，但遇到 `20k+` token 长证明题时微小量化误差不断累积，导致模型在 `<think>` 里反复自我怀疑直至撞上 `32k` 上限（长链难题从 `4/4` 暴跌至 `1/4`，33 题总分掉 **`-18.2 pts`**）。挂载纯云端 MXFP4 训练的循环适配器 + `LoopCD-Hidden (ω=0.3)` 后（训练中从未见过 1.75-bit 噪声！）：

| 配置（`32,768` Token 上限，`all33` 套件） | 引擎 / 硬件 | 全部 33 题 | 13 道最难题 | 4 道 20k+ 长链难题 | 平均 Tokens |
|---|---|---:|---:|---:|---:|
| **Stock `1.75-Bit` (`T=1`)** | `sushi` · Mac 128GB | `57.6%` (19/33) | `30.8%` (4/13) | `25.0%` (1/4，3 题超时) | `~20,500` |
| **Looped `1.75-Bit` (`T=2`, `R4-B'@200` STQ 训)** | `sushi` · M5 Max | `66.7%` (22/33) | `46.2%` (6/13 宽松) | `75.0%` (3/4) | `19,380` |
| **Looped `1.75-Bit` (`T=2 + LoopCD ω=0.3`, `R5-A@250`)** | `sushi` · M5 Max | **`75.8%` (25/33, `+18.2 pts`)** | **`53.8%` (7/13, `+23.0 pts`)** | **`100.0%` (4/4, 0 超时)** | **`17,324`** |
| **Stock Full Precision (`T=1` 参考)** | 云端 `MXFP4/BF16` | `75.8%` (25/33) | `61.5%` (8/13) | `100.0%` (4/4) | `16,979` |

此外，`sushi` 作者 `@beamivalice` 在 Apple Silicon（`sushi 1.8.1`，`95 GiB` 流式预算 + DSpark）上独立复现 AtCoder `abc392_d`：开启 `LoopCD-Hidden (ω=0.3)` 后，推理字符减少 **`43.3%`**、总耗时从 `103.4 s` 降至 **`66.0 s`（`-36.2%`）**，且 `42/42` 单测全过。

### 6.3 亮点三：冻结 `L38–39` 彻底根治低 bit `<think>` 不闭合死循环

`@aiordanescu` 在 AMD Strix Halo（`libosmos`，~2-bit）上发现旧版 `R5-A@300` 在 Agent 对话中会出现推理停不下来的死循环（seed 6 跑满 4000 token 仍无答案）。切换为冻结 `L38–39` 的 **`v41-000060`** 后，相同请求下 **Turn 1（seeds 1–15）与 Turn 2（seeds 1–6）死循环均为 `0`**，且 token 范围从 `17–4,000` 收敛到 `10–82`（`T=2`）。

### 6.4 必须看到的边界：来自 `REVIEW_2026-12-05.md` 的严格方法学审计

为了遵循本图谱“**看对照口径，不盲信头条数字**”的原则，必须如实记录仓库内已公开的跨仓独立审计报告（`docs/REVIEW_2026-12-05.md`）指出的关键局限：

1. **全精度 `lcb53` 胜过 Stock 的统计显著性尚未确立**：单次采样（`temp=1.0`，`n=53`）下，`T=3+CD`（48/53）对比 Stock（47/53）的 Fisher 精确检验 $p = 1.0$（32k 下 45 vs 42 亦为 $p = 0.61$）；而且 `T=3` 与 `ω=0.3` 绑定（缺少 `T=3, ω=0` 和 `T=2, ω=0.3` 交叉格），64k 组由 32k 触顶题补跑拼接，且 Stock 64k 跑在 `4× RTX PRO 6000`、其他五组跑在 `4× H200`；在 `all33 @ 64k` 子集上 Stock（31/33）反而领先头条组（30/33）。
2. **关于“总耗时更低”的口径**：`-37.4%` 是相对 Stock 的**中位数** token 降幅（均值 `-22.7%`）；但对比匹配权重的 `1-Pass Same-LoRA` 时，token 仅少 `-5.6%` 均值 / `-4.4%` 中位数（说明大部分“精简思考”来自微调数据与 CoT Elision，而非纯循环本身）；在 64k 批测中，`T=3+CD` 的总请求墙钟时间比 Stock 高 **`+26%`**。
3. **旧版 `Agentic19` 数据作废**：早期表格里 `R5-A@300` 的 `10/19` 对比 Stock `3/19` 已被证实是评测脚本 Bug（误传 `thinking: True` 静默关掉了思考模式，且使用了非原生工具格式）；PR `#6` 修复原生 `<｜DSML｜>` 工具与 `enable_thinking: True` 后，Stock 自身即达 `16/19`（`84.2%`）。**因此绝不能用旧 `Agentic19` 列去选 `R5-A`**，统一以 `v41-000060` 为准。
4. **外推复现性限制**：训练数据未公开（已通过 13-gram 检查排除 `hard20_disjoint` 重叠，但外部无法独立核验），训练配方已在审计后通过 `V41_RECIPE.md` 与多次 bugfix 补齐。

> **客观评价**：即便扣除统计噪声，路线 A 依然证明了四件极有工程价值的事实——① 极小适配器（`0.0057%`）在 552B MoE 上可以**真正打开 mHC 循环通道**并实现同权重随深度单调提升（压过 `1-Pass Same-LoRA` 和 `Anchor-Only`）；② 循环 + `LoopCD-Hidden` 对**极端低 bit 量化（1.75-bit）的长链纠偏**收益巨大且被第三方复现；③ 冻结末两层（`L38–39`）是保护 `<think>` 停机与兼容原生投机草稿器 `DSpark` 的关键设计；④ `vLLM` 零 Fork 插件可实现 **Full Decode CUDA Graph** 级生产部署。

---

<a id="route-b"></a>

## 7. 路线 B 详解：编码器原生 `Looped CED`（`arXiv:2611.13378`）——让循环不再撑爆 KV Cache

与路线 A“冻结改造解码器”截然相反，UCSD / 清华 / 南京大学团队在 **2026 年 11 月 9 日**发表的 [**Looped CED**](https://arxiv.org/abs/2611.13378) 回答了一个更底层的系统–架构协同问题：**如果从头设计并服务化一个循环版 DeepSeek-V4.1-Flash，循环究竟应该放在 CED 的哪一段，才能既拿到循环质量增益、又不让全局 KV Cache 随轮数膨胀？**

### 7.1 改了哪些层？为什么必须循环 Encoder（`L2–L19`）？

![Looped CED Figure 1：因果编码器-解码器循环位置选择与单 token 常驻全局 KV 对比](figures/fig1_looped_ced_overview.png)
> **图源与读图指南**：原论文 **Figure 1**，Leng et al., *Looping Deeper Without Growing the KV Cache*（[`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378)，PDF 第 2 页，详见 [`figures/SOURCES.md`](figures/SOURCES.md)）。(a) 对比编码器循环、解码器循环与稠密循环的预填充路径差异；(b) 展示 CED 跨层共享与末轮 KV 跨轮共享叠加后的常驻全局 KV 缩减（12 层实验 `20×`，552B DeepSeek-V4.1-Flash `T=8` 达 `36.8×`）。

在 40 层的 DeepSeek-V4.1-Flash 拓扑中，Looped CED 将循环核心放在**编码器内部 18 层（`L2–L19`）**：
- **`L0–L1`**：非循环 Prelude（仅 SWA）。
- **`L2–L19`（18 层循环核）**：重复执行 `T` 轮（实验重点测试 `T=4` 与 `T=8`）。因为该区间囊括了全部 3 个编码器全局 KV 源层（`L2, L8, L14`），每一轮循环都在**迭代精炼全局 KV 本身**，进而让 `L20` 投影出的共享 Decoder 全局 KV 也随之精炼。
- **`L20` & `L21–L39`**：不循环。`L20` 只在编码器完成全部 `T` 轮后投影一次最终的 Decoder 全局 KV；Prefill 依然完全跳过 `L21–L39`（除最后局部滑窗外）。
- **Engram `L14` 的循环处理**：`sglang ced loop` 插件中，`L14` 的 Engram 查表与 KV 投影只在第 1 轮执行一次，隐状态门控在每一轮执行。

**为什么不循环 Decoder？（受控 90M / 150M / 340M 预训练消融铁证）**：
- 在 12 层 CED（`L0–5` 编码器，`L6–11` 解码器，150M 参数，6.0B tokens，FineWeb-Edu 2048 上下文）上：
  - **CED 无循环**：验证 BPB = `0.8716`（Dense 无循环 `0.8747`）。
  - **Dense 循环 `L2–5`**：BPB = `0.8461`（增益 `0.0287`，但全局 KV = `48 KB/token`）。
  - **CED 编码器循环 `L2–5`**：BPB = **`0.8468`**（增益 **`0.0248`**，回收 **86%–93%** 稠密循环增益，且全局 KV 仅 **`8 KB/token` = 1/6**！29.6B tokens 扩展训练下 DCLM CORE 从 `19.09 → 21.63`，**`+2.54 pts`**）。
  - **CED 解码器循环 `L7–10`**：BPB = `0.8648`（增益仅 `0.0068`，不足编码器循环的 **28%**；即便训长 5× 到 29.6B tokens 仍只拿到 **38%** 增益）。
  - **YOCO-U 风格（SWA-Only 编码器循环，把全部全局 KV 推迟到边界）**：短上下文均分看似不错，但超过 128-token SWA 窗口后，上下文每翻倍长程差距就持续扩大，到 1024–2048 位置损失 30% 长程增益。
- **核心设计法则**：**要让循环深度在长上下文下持续有效，被循环的层块必须主动重算全局 KV 源，而不能只反复读取冻结的全局 KV 或纯局部 SWA！**

### 7.2 怎么训练与缓存？随机深度诱导不动点 → 零轮次 KV 增长

如果简单把 `L2–L19` 循环 `T=8` 轮并为每轮保存独立 KV，即使有 CED 跨层共享，全局 KV 仍会膨胀 $1 + 0.6(T-1) = 5.20\times$（`1,630 → 8,476 B/token`）。Looped CED 通过**随机深度预训练**实现了**无损末轮 KV 共享（Last-Round KV Sharing）**：

- **训练方式**：每条训练序列从均值 8 的泊松分布（下限截断为 1）中随机采样循环轮数，仅对最后 4 轮做截断反传（Truncated BPTT）；不额外加辅助一致性损失。
- **机制效果**：下游解码器暴露在各种随机深度的编码器输出下，迫使循环核快速收敛到一个**收缩不动点（Contractive Fixed Point）**。推理执行固定 `T=8` 轮时，每层只保留**最后一轮的全局 KV 与 SWA KV**供后续 token 的所有轮次读取，BPB 差异仅 **`-0.0002` ~ `0.0000`（近乎完全无损）**！
- **反证消融**：若改用**固定深度 8 轮训练**（不采样随机深度），推理时开启末轮 KV 共享会导致 BPB 灾难性恶化 **`+0.0317`**（从 `0.8484 → 0.8801`），直接抹消了几乎全部循环收益。

### 7.3 552B DeepSeek-V4.1-Flash 生产级服务实测（`4×GB200 TP4` / `8×H200 TP8`，`SGLang`）

![Looped CED Figure 4：552B DeepSeek-V4.1-Flash 在 4×GB200 上的吞吐、并发与多轮 Agent TTFT 实测](figures/fig4_deepseek_v41_gb200.png)
> **图源与读图指南**：原论文 **Figure 4**，Leng et al.（[`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378)，PDF 第 8 页）。在 `4×GB200 (TP4)` 上使用 `SGLang` 实测 552B DeepSeek-V4.1-Flash 循环 `L2–L19`（`T=4, 8`）：(a) 8K/1K 吞吐随并发变化；(b) 各负载峰值吞吐（128K `T=8` 从 OOM 提升至 38 并发 `199 tok/s/GPU`）；(c) 多轮 Agent 轨迹中位 TTFT（512 并发从 `345 s` 降至 `11.6 s`，**`29.7×`**）。

![Looped CED Figure 5：交互式解码速度-吞吐帕累托曲线与真实负载单请求 GPU-s 成本对比](figures/fig5_looped_ced_workloads.png)
> **图源与读图指南**：原论文 **Figure 5**，Leng et al.（[`arXiv:2611.13378v1`](https://arxiv.org/abs/2611.13378)，PDF 第 10 页）。(a, b) `4×GB200` 与 `8×H200` 上吞吐对单用户 p90 解码速度曲线；(c) 4 类真实轨迹的单请求 GPU-s 成本倍率（`T=8`），推理长输出场景（`2K→4K`）编码器与解码器循环持平（`3.7×`），长文档输入场景（`100K→1K`）编码器循环存在预填充溢价，可用非对称深度 `T_p < T_d` 对冲。

在 `4×GB200 (TP4/EP4)` 上以 `T=8` 循环 `L2–L19`（与基线拥有完全相同的 MoE 解码 FLOPs）：

| 指标（`T=8`, `4×GB200`, `SGLang`） | 标准 Per-Layer + Per-Round KV | CED + Per-Round KV | **Looped CED（Last-Round KV）** | **Looped CED 优势** |
|---|---:|---:|---:|---|
| **单 Token 全局 KV** | `60.0 KB` | `8.5 KB` | **`1.6 KB`** | **`36.8×` 更小**（较 CED 每轮版小 `5.2×`） |
| **单节点可用 KV 池** | `0.13 M` tok | `0.98 M` tok | **`5.11 M` tok** | **`39×` 更大**（与无循环 CED 一致） |
| **8K 输入 / 1K 输出吞吐** | `50.9 tok/s/GPU` | `142.5 tok/s/GPU` | **`185.1 tok/s/GPU`** | **`3.6×`**（ShareGPT 上达 `5.0×`） |
| **32K HBM 饱和纯解码吞吐** | — | `289.3 tok/s/GPU` | **`818.5 tok/s/GPU`** | **`2.8×`**（大 batch 摊薄 552B MoE 权重读取） |
| **128K 长上下文并发与吞吐** | **OOM（0 并发）** | 最多 7 并发 | **`199.2 tok/s/GPU`（38 并发）** | **从 OOM 到 38 并发**（`T=4` 时吞吐 `16.5×`） |
| **多轮 Agent 中位 TTFT（`c=512`）** | — | `345.1 s` | **`11.6 s`** | **`29.7×` 更低延迟**（KV 池不打满、无抢占） |

**Prefill 代价与非对称深度缓解（`T_p < T_d`）**：
- 由于编码器循环会把 `T` 轮放进 Prefill 路径，未命中缓存的长提示 Prefill 单位耗时在 `T=8` 下是无循环 CED 的 `5.12×`（`T=2` 为 `1.54×`，`T=4` 为 `2.72×`）；但在解码主导的长 CoT 推理场景（>95% 时间在解码），总成本与解码器循环持平（`T=8` 约为无循环的 `3.7×`）。
- 得益于随机深度训练，可在推理时采用**非对称预填充/解码深度（`T_p = 4, T_d = 8`）**：保留 **>99%** 的 8 轮验证损失增益，同时把 GB200 Prefill 成本倍率从 **`5.1×` 砍半至 `2.7×`**。

---

<a id="compare-ab"></a>

## 8. 深度对照：为什么同样是 DeepSeek-V4.1，两条路线给出“相反”的循环位置？

把路线 A 与路线 B 并置，会发现一个极其精彩的工程洞见——它们并不矛盾，而是回答了**不同权重约束与预算下的最优解**：

```mermaid
flowchart LR
    Q{"起点是什么？"}
    Q -- "已有冻结 552B 权重<br/>预算极小 (单卡 <$50)" --> RA["路线 A：解码器中段 Loop (L24–35)<br/>• 不动 L0–20：零重算全局 KV，保住 Prefill 跳过 Decoder<br/>• 借 L24/28/32 Reindex 重查 L20 全局 KV<br/>• 仅 31.5M Adapter + 每轮 0.8MB SWA 缓存<br/>• 冻结 L38–39：保 DSpark 草稿 & 停机校准<br/>• 叠加 LoopCD-Hidden 救活 1.75-bit 端侧量化"]
    Q -- "从头预训练 / 全量重构<br/>追求极深循环 (T=4~8) 与长上下文扩展" --> RB["路线 B：编码器原生 Looped CED (L2–19)<br/>• 迭代精炼 L2/L8/L14/L20 全局 KV 源<br/>• 避免解码器只读静态 KV 导致的长程衰减<br/>• 随机深度训练 → 末轮 KV 无损共享 (0 轮次 KV 增长)<br/>• 552B 4×GB200 撑起 38 路 128K 并发<br/>• Prefill 代价可用 T_p < T_d 对冲"]
```

| 对比维度 | 路线 A：Jason Titus `v4.1`（解码器中段改造） | 路线 B：`Looped CED`（编码器原生循环） |
|---|---|---|
| **循环区间 / 占总层比例** | `L24–35`（12 / 40 = 30%） | `L2–19`（18 / 40 = 45%） |
| **对全局 KV 的影响** | **零写入、动态重读**：不改 `L20` 全局 KV，靠 `L24/28/32` Reindex 用新查询重选 Top-512 | **迭代重写 + 末轮覆盖**：反复精炼 `L2/L8/L14/L20` 全局 KV，仅保留末轮覆盖写入 |
| **Prefill 延迟变化** | **基本不变**（解码器仍跳过大部分 prompt prefill） | **上升**（编码器跑 `T` 轮，可用 `T_p < T_d` 缓解） |
| **Decode 单步计算增加** | `T=2`: `40→52` 层（`+30%`）；`T=3`: `40→64` 层（`+60%`） | `T=2`: `+45%`；`T=4`: `+135%`；`T=8`: `4.15×` 层数（实测延迟 `3.95×`） |
| **跨轮状态机制** | 显式 `WorkspaceEntry`（4-stream mHC 凸门控 + 低秩残差）+ Core/Coda LoRA + `LoopCD-Hidden` | 经典 Prelude–Core–Coda 输入注入 + 随机深度诱导收缩不动点 |
| **与 `DSpark` 投机解码兼容** | **原生兼容（`1.50×–1.58×`）**，因冻结 `L38–39` | 编码器循环不改 `L37–39` 结构，理论上同样兼容（论文未实测 DSpark） |
| **适用场景** | 社区/中小团队低成本赋能 552B 开源底座、端侧极低 bit 量化恢复、快速验证循环推理 | 基座大模型团队从头预训练深循环 MoE、超长上下文高并发云端集群服务 |

---

<a id="taxonomy"></a>

## 9. 放入 `07_loop` 全景体系：方法归类与主流循环模型横向对比

### 9.1 在 `07_loop` 分类框架中的定位

依据本图谱 [《Loop Transformer 技术全景》](../../survey/Loop_Transformer_Survey_zh_illustrated.md) 的**四层十三族（`F01–F13`）**、交互地图**六类方法视角（`A–F`）**与 [技术导读](../../docs/guide.zh.md) 的**四个独立设计轴**：

| 工作 | 13 族主归类（`F01–F13`） | 交叉涉及技术族 | 地图视角（`A–F`） | 四设计轴画像（粒度 / 反馈对象 / 权重来源 / 预算策略） |
|---|---|---|---|---|
| **Looped DeepSeek-V4.1 (`v4.1`)** | **F07 · 改造升级与免训练** | **F08**（vLLM CUDA Graph / Fused LoRA / LoopCD / 1.75-bit 量化）、**F09**（Dual Progressive Margin）、**F03**（4-stream mHC 跨轮通道） | **D · 给已有模型加循环** + **E · 降低推理开销** | **解码器中段块（12 层）** / **4-stream mHC 凸门控状态 + 低秩残差** / **冻结主干 + `0.0057%` 适配器** / **推理期外部指定 `T∈{1,2,3}` + `LoopCD-Hidden`** |
| **Looped CED (`2611.13378`)** | **F08 · 推理效率与部署** | **F03**（非对称 CED 规模化架构）、**F05**（随机深度不动点收敛） | **E · 降低推理开销** + **B · 训练循环模型** | **编码器主体块（18 层）** / **输入注入 + 迭代精炼全局 KV** / **从头预训练（共享物理权重）** / **训练随机深度（Poisson $\bar{r}=8$），推理固定或非对称 `T_p < T_d`** |

### 9.2 横向对比：Looped DeepSeek-V4.1 与 2025–2026 代表性循环模型及改造方法

#### 表 A：与工业/前沿大规模 Loop 模型对比（对应综述 §7.1 & §7.3）

| 模型 / 方案 | 机构 / 公开时间 | 参数规模 | 权重来源 | 循环位置与粒度 | 跨轮信息通道 | 长上下文 KV 策略 | 推理 / 部署特征 | 核心证据口径 |
|---|---|---|---|---|---|---|---|---|
| **Looped DeepSeek-V4.1 (`v4.1`)** | Jason Titus（2026-12） | **552B MoE**（+31.5M Adapter） | **冻结改造**（单卡 <$50） | **Decoder 中段 `L24–35`**（12 层 × 2/3） | 4-stream mHC 凸门控 `WorkspaceEntry` + Core/Coda LoRA + `LoopCD-Hidden` | 复用冻结 `L20` 全局 KV + **每轮独立 128-tok SWA** + `L24/28/32` **重跑 Indexer** | `vLLM` CUDA Graphs（`506 tok/s @ c=36`）、Mac `sushi` 1.75-bit 救场、保 `DSpark` `1.5×` | 同引擎 `lcb53` 6 组消融（`n=53` 样本量小）；1.75-bit 量化救场 `+18.2 pts` |
| **Looped CED (DeepSeek-V4.1)** | Leng 等（2026-11） | **552B MoE**（服务）/ 340M（质量） | **从头预训练**（服务用原/虚拟权重） | **Encoder 主体 `L2–19`**（18 层 × 4/8） | 输入注入 + 随机深度不动点迭代精炼全局 KV | **CED 跨层共享 × 末轮 KV 跨轮共享**（`1.6 KB/tok`，降 `36.8×`） | `SGLang` 4×GB200 支撑 **38 路 128K**、TTFT 降 `29.7×`、支持 `T_p < T_d` | 质量在 ≤340M 稠密模型验证；552B 为纯服务吞吐/显存实测 |
| **GLM-5.4** | Z.ai（2026-11） | **750B 级**（GLM-5 基座） | **全量继续训练改造**（30B 对照多 ~10% 算力） | 中段 Block `L27–54`（28 层 × 2） | 逐 token **Damp Gate** 渐进写回 $x_1 = x_0 + \beta_1(h_1 - x_0)$ | **两库稀疏 MLA**：复用首轮稀疏前缀 KV + 复用首轮索引 + 第二轮 128-tok SWA | 与推理基建协同设计融合 kernel，`70–200 tok/s`；输出长度降 `10–14%` | 30B 等参训练消融；750B 对比 2T–3T 为发布方能力主张 |
| **SenseNova-Loop-9B** | SenseNova（2026-11） | **~9B 稠密**（14.6B 等效） | **从头预训练** | 中段 Block `[4, 28)`（24 层 × 2，56 层执行） | **双流 mHC**（20 次 Sinkhorn）+ 3:1 线性/全注意力 | 512K 上下文；4-bit 权重 + 8-bit KV 下 256K 约 15 GiB | 开源 Apache-2.0；SGLang/vLLM PR 支持；多模态图文输入 | 不同 `R=1..4` 分别匹配训练与推理深度的扩深实验 |
| **Dory1.0-4B** | NVIDIA / Fishman 等（2026-11） | **4B nGPT** | **从头预训练**（6T，前 4.5T NVFP4） | 三段式 20 块核心 × 弹性 1–4 轮 | 每轮重注入输入 $u$ + 逐 token L2 归一化 | **仅缓存末轮 KV**（任意循环数下常驻 KV 不变）+ 3:1 SWA/全注意力 | 开源 BF16/MXFP8/NVFP4/GGUF；难度感知循环课程 RLVR | 单检查点推理扫深度（`SWE-bench 50.3→59.5→61.8`） |
| **Ouro (LoopLM)** | ByteDance（2025-10） | **1.4B / 2.6B** | **从头预训练**（7.7T） | **整栈共享**（Model-loop × 4） | 每轮 LM Head 损失 + 熵正则学习式退出门 | 原始逐轮 KV（后续衍生 LLA / LoopKV / LoopVQ / LoopCache 等） | 158 篇引用底座；早退由 CDF 阈值控制 | 匹配平均退出深度对比退出门策略 |
| **MoLT / U-MoLT** | HUST / ByteDance Seed 等（2026-11） | 113M / 700M / 3B MoE | **从头预训练**（400B） | 编码器构建记忆 + 交叉注意解码器读出 | **MoLA**：以严格前缀 `j < t` 的 **KV 作为跨轮记忆**（消除同位依赖） | 编码器生成记忆 KV，按需跳过中间解码器遍历 | `MoL-Hybrid-2` 在 113M 计时与非循环 OLMo3 持平（`996.6 vs 1000.6 ms`） | 700M 验证交叉熵 `1.7×` token 效率；计时与质量跨规模 |

#### 表 B：与 `F07` 存量改造路线专项对比（回答“改造到底要花多少代价？”）

| 改造方法（`F07`） | 权重改动范围 | 训练成本 | 核心稳定机制 | 在 552B / 旗舰级的可行性与定位 |
|---|---|---|---|---|
| **Training-Free Looped** (`2605.23872`) | 0%（纯推理包装） | 零训练 | 阻尼欧拉 / RK 子步（把层视为 ODE 步） | 零成本但增益小（+1~2.6 分），难以在复杂长思维链上产生显著跃迁 |
| **Relaxed Recursive** (`2410.20672`) | 共享块 + 逐层 LoRA | 中等继续训练 | 用逐层 LoRA “松弛”严格共享约束 | 面向压缩既有模型（如 Gemma 2B），并非给超大 MoE 免费扩深 |
| **UpLoop / LoopRes** (`2610.25004` / `2611.31094`) | 门控层级循环 / 注意力残差微调 | SFT / 适配训练 | 跨轮注意力残差读取早期轮输出，打破 `R=2` 饱和 | 多在 1.7B–4B 稠密模型验证；证明“跨轮信息通道”决定改造上限 |
| **RELOAD** (`2611.07736`) | 中段块阻尼循环微调 | 轻量微调 | 阻尼循环 + 有类型决策读出 | 在 0.4B–4B 判别式决策模型上最高 +23 分，偏非生成决策场景 |
| **GLM-5.4** (Z.ai) | **100% 权重继续训练** | **高**（约 +10% 额外预训练/SFT 算力） | 逐 token Damp Gate + 两库稀疏 MLA + 索引复用 | 工业旗舰上限路线：改变全部基座权重，获得最彻底的隐式推理迁移 |
| **Looped DeepSeek-V4.1 (`v4.1`)** | **0.0057% 外部适配器**（31.5M） | **极低（单卡 `<$50`）** | 4-stream mHC 凸门控 `WorkspaceEntry` + `Dual Progressive Margin` + 冻结 `L38–39` + `LoopCD-Hidden` | **“社区可复现的 552B 改造甜点”**：不重训主干、零全局 KV 增长、可救活极端低 bit 量化，代价是全精度绝对增益仍受限于冻结底座 |

### 9.3 对 `07_loop` 综述核心趋势与开放问题的回应

Looped DeepSeek-V4.1 的两条路线直接回应了本图谱 [§8 趋势判断](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/trends) 与 [§9 开放问题](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/questions) 中的四条核心论断：

1. **印证趋势 #3（中段收敛）与 #12（循环间信息通道）**：无论是 GLM-5.4 的 `Damp Gate`、SenseNova-Loop 的 2-stream `mHC`，还是 Jason Titus `v4.1` 把 4-stream `mHC` 门控从 `0.6%` 撬开到 `6.9%` 后激活 `T=3` 单调增益，都说明**“跨轮传什么、怎么融回多流残差”比单纯多跑几遍更重要**。
2. **揭示“索引复用 vs 索引重选”的新分叉**：GLM-5.4 在第二轮**复用首轮稀疏索引**（零索引开销），而 Jason Titus `v4.1` 利用 DeepSeek-V4.1-Flash 的 CSA2 Reindex 层（`L24/28/32`）在每轮**重跑稀疏索引**去读 `L20` 全局 KV。两者构成“省算力 vs 改检索焦点”的直接对照。
3. **补上趋势 #6（推理瓶颈）与 #10（工具链）的 552B 实测拼图**：`Looped CED` 在 4×GB200 上证明了 552B `T=8` 从 OOM 到 38 路 128K 并发的可行性；`dsv41_loop` 证明了零 Fork `vLLM` 插件也能拿下 `FULL_DECODE_ONLY` CUDA Graphs（`10.1×` 提速）并保住 `DSpark` 原生投机草稿器。
4. **发现新的落地红利——循环深度对抗极端量化漂移**：此前 `F08` 的量化研究（LoopQ、LoopVQ、SRFT）主要担心“循环对量化脆弱”；而 `1.75-bit` Mac + `LoopCD-Hidden` 的实测反过来展示了一种新可能——**用极小全精度循环适配器 + 隐状态对比解码，去校准 1.75–2 bit 端侧超大 MoE 在超长推理链上的累积漂移**。

---

<a id="references"></a>

## 10. 工程选型启发与参考资料索引

### 给工程团队的五条实操结论

1. **改造已有 CED 架构（如 DeepSeek-V4.1）时，优先锁死全局 KV 源与最后两层读出**：把循环限制在全局 KV 消费者中段（`L24–35`），冻结 `L0–20` 保住 Prefill 吞吐与全局 KV 边界，冻结 `L38–39` 保住 `<think>` 结束分布与原生投机草稿器（`DSpark`）。
2. **从头预训练深循环 CED（`T ≥ 4`）时，必须把循环放进包含全局 KV 源的编码器，并采用随机深度训练**：否则要么损失长上下文扩展性（解码器循环），要么遭遇每轮 KV 膨胀导致 128K 并发 OOM（固定深度训练）。
3. **验证循环改造是否“真循环”，必跑三项基线**：① 同引擎 Stock；② **`1-Pass Same-LoRA`**（同权重只跑 1 遍）；③ **`Anchor-Only T=2`**（断开状态回边），同时监控 `tanh(gs)` 幅值，防止门控闭合退化为普通微调。
4. **评估推理收益要算“总层执行 × 总 token × 批吞吐”三本账**：单看 token 缩短不够，必须同时检查 `vLLM` 是否捕获了 CUDA Graph、是否破坏了投机草稿器、以及全批墙钟时间是否真正下降。
5. **端侧极低 bit 量化场景值得重点测试 `Loop + LoopCD-Hidden`**：在 1.75–2.9 bpw 运行数百 B 推理模型时，几十 MB 的 FP16/BF16 循环适配器几乎不占内存，却可能成为抵消长链量化漂移的高性价比外挂。

### 检索到的全网一手资料清单

| 类别 | 名称 | 链接 | 说明 |
|---|---|---|---|
| **技术博客** | Looped DeepSeek-V4.1: Making a 552B Frontier Model Smarter and Faster (and Rescuing 1.75-Bit Local Macs) | [blog.tiltastech.com](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) | Jason Titus（2026-12-01，含 12-04 `v4.1` 更新），路线 A 主文档 |
| **模型权重** | `sliderforthewin/Looped-DeepSeek-V4.1-Flash` | [Hugging Face](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) | 默认根目录即 `v41-000060`（31.5M，428 张量），归档 `r5a-000300` / `r5a-000250` 等 |
| **评测与安装库** | `jasontitus/dsv41-loop-eval` | [GitHub](https://github.com/jasontitus/dsv41-loop-eval) | 一键 Mac / CUDA 安装脚本、6 组 `lcb53` 汇总 JSON、问题集与评测脚本 |
| **训练与插件库** | `jasontitus/mlx-stq-trainer` | [GitHub](https://github.com/jasontitus/mlx-stq-trainer) | 含 `src/exl3_mlx/loop.py`、`vllm_loop/`（`DESIGN.md`、`math_ops.py`）、`docs/V41_RECIPE.md`、`docs/LOOP_VRAM_AND_VLLM_CUDAGRAPH_OPTIMIZATIONS.md` |
| **独立代码/统计审计** | `REVIEW_2026-12-05.md` | [GitHub](https://github.com/jasontitus/mlx-stq-trainer/blob/main/docs/REVIEW_2026-12-05.md) | 2026-12-05 跨仓审计报告，核查统计显著性、`Agentic19` 缺陷与修复状态 |
| **端侧与社区移植** | `beamivalice/sushi#280` · `aiordanescu/libosmos` · `Mikehutu/Looped-DeepSeek-v4.1-Flash-2x-DGX-Sparks` | [sushi#280](https://github.com/beamivalice/sushi/pull/280) · [libosmos](https://github.com/aiordanescu/libosmos) · [2x-DGX-Sparks](https://github.com/Mikehutu/Looped-DeepSeek-v4.1-Flash-2x-DGX-Sparks) | Apple Silicon Metal、AMD Strix Halo（含 `DSpark` 实测与 `#3` 复现）、2× DGX Spark 移植 |
| **核心论文（路线 B）** | Looping Deeper Without Growing the KV Cache: Recurrent Depth for Causal Encoder–Decoders (`Looped CED`) | [arXiv:2611.13378](https://arxiv.org/abs/2611.13378) | Jiaqi Leng 等（2026-11-09），编码器循环 + 末轮 KV 共享 + 552B `SGLang` 4×GB200 服务实测 |
| **核心论文（底座）** | DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression | [arXiv:2609.19969](https://huggingface.co/papers/2609.19969) | 552B CED + CSA2 + FP4 KV + Single-Pass mHC + Engram + DSpark 底座论文 |
| **核心论文（对比解码）** | Decoding Looped Transformers Better for (Almost) Free (`LoopCD`) | [arXiv:2610.02185](https://arxiv.org/abs/2610.02185) | 路线 A `LoopCD-Hidden` 的直接算法来源 |
| **本仓库全景参考** | 《Loop Transformer 技术全景》与术语表 | [图解综述](../../survey/Loop_Transformer_Survey_zh_illustrated.md) · [术语与算法索引](../../docs/glossary.zh.md) · [技术导读](../../docs/guide.zh.md) | `F01–F13` 分类体系、376 篇论文索引与 GLM-5.4 / SenseNova / Dory / Ouro / MoLT 案例 |

---

<p align="center"><a href="Looped-DeepSeek-V4.1-Deep-Dive.en.md">Read the English version →</a> · <a href="../README.zh-CN.md">返回论文精读目录</a> · <a href="../../README.zh-CN.md">返回 Atlas 首页</a></p>
