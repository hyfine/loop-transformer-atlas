<p align="center"><a href="README.md">English</a> · <b>简体中文</b></p>

<p align="center"><a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh"><img width="64" src="assets/mark.svg" alt="循环 Transformer 图谱标志"></a></p>

<p align="center">
  <a href="https://github.com/hyfine/loop-transformer-atlas/actions/workflows/ci.yml"><img src="https://github.com/hyfine/loop-transformer-atlas/actions/workflows/ci.yml/badge.svg" alt="Atlas CI"></a>
  <a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh"><img src="https://img.shields.io/badge/在线交互图谱-GitHub_Pages-0e7490" alt="在线交互图谱"></a>
  <a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library/all/frontier"><img src="https://img.shields.io/badge/前沿增量-更新至_2026--12--28-d97706" alt="更新至 2026-12-28"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-334155" alt="MIT 许可"></a>
</p>

# Loop Transformer Atlas · 循环 Transformer 技术图谱

**只存一组权重，却能多算几轮。下一轮究竟买到了什么？**

[**按章节浏览图解综述 →**](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/digest) · [下载工作簿](survey/Loop_Transformer_Landscape.xlsx) · [原件归档说明](survey/README.md)

**推荐在 PC 端阅读全文：** [打开《Loop Transformer 技术全景》中文图解综述](survey/Loop_Transformer_Survey_zh_illustrated.md)。所有章节、插图和表格都在同一页，适合连续阅读。

[专业术语、缩略词与算法索引](docs/glossary.zh.md)：按主题查英文全称、中文释义和原始论文。

**微信公众号版：** [点击阅览图文全文（网页版）](https://hyfine.github.io/loop-transformer-atlas/wechat/公众号正文.html) · [在手机微信中阅读公众号原文](https://mp.weixin.qq.com/s/Poxa25iG-8ZYJcdpjBVsDg) · [完整素材与排版工具](wechat/README.md)

## 论文精读专栏 · 持续更新

针对新发布与里程碑式 Loop Transformer 论文的长篇深度解析——直接引用原论文高清图表并注明出处、核验全部实验数值与适用边界。[**在网页版浏览专栏 →**](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#deep-dives) · [完整精读目录](deep-dives/README.zh-CN.md) · [新增论文模板](deep-dives/TEMPLATE.md)

| 发布日期 | 模型 / 论文 | 机构与规模 | 阅读版本 | 一句话核心结论 |
|---|---|---|---|---|
| **2026-12-08** | **[MiMiMo](deep-dives/2026-12-mimimo/README.md)** · [arXiv:2612.13385v1](https://arxiv.org/abs/2612.13385v1) | 小米 LLM-Core & 上海交大 · **708.9B MoE**（24B 激活，HySparse2） | [简体中文](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.zh.md) · [English](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.en.md) · [10 张原图](deep-dives/2026-12-mimimo/figures/SOURCES.md) | Self-Decoder `L2–L23` 专家绑定循环（仅 `+0.74%` 参数）追平 `+38%` 深度升级，在多轮重复数据下呈现显著自正则化（验证 Loss `-11%`），并减少 `11%–36%` Agent 生成 Token。 |
| **2026-12-04** | **[Looped DeepSeek-V4.1](deep-dives/2026-12-looped-deepseek-v4.1/README.md)** · [arXiv:2611.13378](https://arxiv.org/abs/2611.13378) | **552B MoE**（16B/8B 激活，非对称 CED + mHC） | [简体中文](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md) · [English](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.en.md) · [4 张图](deep-dives/2026-12-looped-deepseek-v4.1/figures/SOURCES.md) | 对照冻结 552B 底座解码器中段适配器（`31.5M` 参数，`0.0057%`，`vLLM` CUDA Graph）与编码器原生 `Looped CED` 末轮 KV 共享（`T=8` 全局 KV 降 `36.8×`）。 |

[![六种循环方法：共享变换、逐块与逐层重访、按 token 分配深度、门控改造检查点、跨轮 KV 记忆，以及世界状态细化。](assets/methods.svg)](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#map)

六幅图是不同方法，不是一个模型的六个步骤：**B** 改变「哪些层再算」，**C** 改变「哪些 token 再算」，**E** 改变「下一遍能读到什么」。[在交互地图中对照六种方法 →](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#map)

循环 Transformer **沿深度**复用同一变换：权重可以不变，激活状态却在每轮变化。它不是智能体反复调用大模型，也不是生成更长的文字思维链。[SenseNova-Loop-9B 配置](https://huggingface.co/sensenova/SenseNova-Loop-9B/blob/main/config.json)很适合作为起点：**32 个独立层，执行 56 层次**。多出的 24 次执行来自重访中间块，而不是多保存了 24 层参数。

## 图解主线：从一次层重访，读到一次工程决策

11 月 26 日的图解版以 **四层技术栈、十三个技术族**组织 **376 篇论文**，另列 17 项模型／工业发布和 7 篇博客／报道。网页版按原文顺序推进；每章可切换中英导读、展开对应中文原文和表格，查看高清图以及随附的可编辑 SVG。

| 按原文顺序读 | 读完应能回答 |
|---|---|
| [§0 一页结论](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/digest) → [§1 概念与设计空间](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/design) | 到底重复了什么？为什么 `ABAB` 与 `AABB` 同样只存两组权重，却不是同一计算？ |
| [§2 六阶段历史](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/history) → [§3 家族树与谱系](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/lineage) → [§4 泳道](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/lanes) | 何时从研究表达力转向训练、服务？图中哪些联系比“先后发表”更强？ |
| [§5 四层分类](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/taxonomy) → [§6 十三族深读](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/families) | 一项工作的核心对照是模型、训练、推理还是理解与应用？每族配有十篇选读。 |
| [§7 模型与工业实践](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/industry) → [§8 趋势](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/trends) → [§9 开放问题](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/questions) | 收益究竟来自同检查点加深、等训练步时，还是等 FLOPs／KV 的结构比较？ |
| [§10 工程选型](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/decisions) → [§11 来源](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/sources) → [术语表](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#survey/glossary) | 哪些权重可以改？瓶颈在哪？做什么对照能推翻预期的收益？ |

**按时间选读：** 5 分钟读 §0、§3、§8；30 分钟读 §1、§2、§4、§5、§7；两小时沿主线阅读全文，对照[每族十篇的 130 篇精选](survey/reading-list.csv)与[43 篇近期增量](survey/latest-papers.csv)。两份清单有重叠；仓库链接到出版方，不托管论文全文。

## 配套交互工具

| 想弄清什么 | 从这里开始 |
|---|---|
| 十分钟建立直觉 | [算例、技术史与四组受控实验](docs/guide.zh.md) |
| 掌握全局 | [研究地图](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#map)：家族树、泳道和时间轨迹可切换，保留当前作品。「分类速查」解释每类看什么对照、为什么归到这里。 |
| 看 11–12 月在解决什么问题 | [前沿技术方向](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#directions)：跨轮记忆、存量改造、少存/少搬 KV、自适应分配、组合推理极限，以及 700B 自正则化与深度安全。每个方向都给出已有证据和下一步验证实验。 |
| 检索综述后新增论文与仓库 | [综述后前沿增量库](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library/all/frontier)：按 `F01–F13` 技术族与条目类型检索全部 58 条 11 月 26 日之后的新论文、综述、模型发布与已核验代码库。 |
| 对照 §7.3 的模型原图 | [GLM-5.4](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/glm) · [SenseNova-Loop-9B](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/sense) · [Dory1.0-4B](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/dory) · [Ouro](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/ouro) · [MoLT](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/molt)。可放大原图，就地展开该模型的综述原文与图注，再核对实验条件。SenseNova 另附轮数扩展实验图。 |
| 跟踪一次代表性计算流程 | [A · 共享层能做什么](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/A) · [B · 训练循环模型](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/B) · [C · 决定循环几轮](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/C) · [D · 给已有模型加循环](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/D) · [E · 降低循环推理开销](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/E) · [F · 细化图、动作或世界状态](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/F) |
| 寻找论文、实现与权重 | [检索文献库](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library) · [一手资料手册](docs/routes.zh.md) · [逐链接访问记录](data/visits.csv) |

## 前沿手记 · 更新至 2026 年 12 月 28 日

持续追踪 11 月 26 日图解综述定格快照之后的 **58 条综述后**新论文、独立综述、模型发布与已核验开源仓库。[**在网页论文库按技术族与类型浏览全部 58 条增量 →**](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library/all/frontier) · [结构化数据源（`data/updates.mjs`）](data/updates.mjs)

| 公开日期 | 进展 | 为什么值得看 |
|---|---|---|
| 12 月 24 日 | [LoopedWSP（`arXiv:2612.41432v1`）](https://arxiv.org/abs/2612.41432v1)（[代码](https://github.com/mbzuai-oryx/LoopedWSP)）· [Good Readers, Poor Writers（`arXiv:2612.41143v1`）](https://arxiv.org/abs/2612.41143v1)（[代码](https://github.com/ElementQi/looped-kv)）· [ACE Music v1 Flash（`arXiv:2612.40640v1`）](https://arxiv.org/abs/2612.40640v1) · [2DSD（`arXiv:2612.35772v2`）](https://arxiv.org/abs/2612.35772v2)（[代码](https://github.com/SqueezeAILab/2DSD)） | LLM 编译 20K 权重循环块在 Maze-Hard 达 `100%` 并外推至 `10 万×10 万` 迷宫（SGD 为 `0%`）；`Looped-KV` 剥离 KV 读/写策略（vLLM `2R−3` 前缀类、`2.97×` 预填充）；`ACE Music` 首个 1.95B 弹性循环流式文生歌（约 7 秒首播）；`2DSD` 二维投机实现 `9.0×` 贪心 / `6.7×` 精确采样加速。 |
| 12 月 22–23 日 | [Marlin（`arXiv:2612.39723v1`）](https://arxiv.org/abs/2612.39723v1) · [Polyphase（`arXiv:2612.39608v1`）](https://arxiv.org/abs/2612.39608v1) · [Reversal Blocking（`arXiv:2612.38583v1`）](https://arxiv.org/abs/2612.38583v1)（[代码](https://github.com/smart-pigsy/reversal-blocking-cot)）· [LoopSlice-CIM（`arXiv:2612.38614v1`）](https://arxiv.org/abs/2612.38614v1) · [Self-Assessment（`arXiv:2612.36998v1`）](https://arxiv.org/abs/2612.36998v1) | `Marlin` 以流形对齐虚拟前缀 KV 槽攻克零泄漏两跳失效（`0.0% → 95.5–99.6%`，比 24-tok CoT 快 `6.3–7.0×`）；`Polyphase` 并行计算 `K` 个相位潜状态；`Reversal Blocking` 跨 31 模型建立 CoT 可监控性下界；`LoopSlice-CIM` 在存算一体架构下将 32 轮 Huginn 解码延迟降 `40.1%`。 |
| 12 月 21 日 | [Post-Training Hybrid Loops（`arXiv:2612.35102v1`）](https://arxiv.org/abs/2612.35102v1) · [OmegaLoop（`arXiv:2612.35519v1`）](https://arxiv.org/abs/2612.35519v1) · [The Depth Tax（`arXiv:2612.35043v1`）](https://arxiv.org/abs/2612.35043v1) · [Edge GPU SSD（`arXiv:2612.34918v1`）](https://arxiv.org/abs/2612.34918v1) | 仅靠后训练在 9B/27B 混合 LLM 上训练门控双遍中段（27B 在 65K 达 `88.3%` 且思考 token 减半）；`OmegaLoop` 统一 CLR 恒等残差与并行/投机解码；`The Depth Tax` 跨 29 语种审计早退公平性；Edge GPU SSD 在 Jetson 32K 降能耗 `2.0–3.5×`。 |
| 12 月 19–20 日 | [Cover-Text Latent CoT（`arXiv:2612.32448v1`）](https://arxiv.org/abs/2612.32448v1) · [Spectral Overthinking（`arXiv:2612.33405v1`）](https://arxiv.org/abs/2612.33405v1) · [LoopSafeDPO（`arXiv:2612.32260v1`）](https://arxiv.org/abs/2612.32260v1) · [DISA（`arXiv:2612.32176v1`）](https://arxiv.org/abs/2612.32176v1) · [LoopLattice（`arXiv:2612.33353v1`）](https://arxiv.org/abs/2612.33353v1) | 末轮 KV + 首轮注入可在无关掩护文本下隐式完成 10–40 步算术（J-lens 恢复 `99–100%`）；谱锐化揭示过度思考的统计成因；`LoopSafeDPO` 与 `DISA` 揭示浅层（`d=1`）安全盲区与边际反转。 |
| 12 月 15–18 日 | [SelfLoop-RL（`arXiv:2612.28220v1`）](https://arxiv.org/abs/2612.28220v1) · [Sharp Frontiers（`arXiv:2612.29078v1`）](https://arxiv.org/abs/2612.29078v1) · [SinkLoop（`arXiv:2612.26528v2`）](https://arxiv.org/abs/2612.26528v2) · [LoopFlash（`arXiv:2612.26350v1`）](https://arxiv.org/abs/2612.26350v1) · [HelixLoop（`arXiv:2612.24497v1`）](https://arxiv.org/abs/2612.24497v1) | `SelfLoop-RL` 拆解提分与省 token 题集（4K 收益在 16K 可能反转）；ICLR 2027 理论给出紧致 `O((JT)^(-1/d))` 前沿；`SinkLoop` 削减 `63–68%` 前缀 KV/FLOPs；`LoopFlash` 贪心加速 `5.56–13.24×`。 |
| 12 月 8–14 日 | [MiMiMo（`arXiv:2612.13385v1`）](https://arxiv.org/abs/2612.13385v1)（[中文](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.zh.md)／[EN](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.en.md)）· [LoopServe（`arXiv:2612.20507v1`）](https://arxiv.org/abs/2612.20507v1) · [SafeLoop v2（`arXiv:2612.18672v2`）](https://arxiv.org/abs/2612.18672v2) · [LoopExit（`arXiv:2612.17080v1`）](https://arxiv.org/abs/2612.17080v1) · [MixLoop（`arXiv:2612.15467v1`）](https://arxiv.org/abs/2612.15467v1) | 小米首次 700B MoE 受控循环实验（`+0.74%` 参数追平 `+38%` 深度升级、验证 Loss `-11%`）；`LoopServe` 步级调度（较 `loop-sglang` 提速 `2.0×`、较补丁 `vLLM` 提速 `2.7×`）；`LoopExit`（128K TTFT `1.92–1.98×`，验证至 69B MoE）。 |
| 11 月 13–12 月 7 日 | [LoopTitan（`arXiv:2611.34821v1`）](https://arxiv.org/abs/2611.34821v1)（[代码](https://github.com/datamllab/LoopTitan)）· [Concertina（`arXiv:2611.18113v1`）](https://arxiv.org/abs/2611.18113v1)（[代码](https://github.com/myboker/concertina)）· [Looped DeepSeek-V4.1（`v4.1`）](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md) · [TALA（`arXiv:2611.39694v2`）](https://arxiv.org/abs/2611.39694v2) · [LoopViM（`arXiv:2612.11715v2`）](https://arxiv.org/abs/2612.11715v2) | `LoopTitan`（开源 17 个权重）证明 Muon 下不循环深层 MoE 可追平循环预训练；`Concertina` 将 Qwen3-4B 折成 2.27B（保留 ~90%）；另见 552B CED 双路线、`TALA`（`12×` KV）与 `LoopViM` 3D 视觉记忆。 |

**值得记住的一组对照：** [Huginn](https://arxiv.org/html/2502.05171v2) 对*同一个检查点*增加推理深度，从 4 轮到 32 轮，ARC-Easy 从 49.07 升至 69.91。[LoopCoder-v2](https://arxiv.org/html/2606.18023v1) 的一至三轮是*分别训练的配置*，SWE-bench Verified 为 43.0 → 64.4 → 27.6。两项研究改变的实验变量不同，不能据此推出通用最优轮数。

## 已核验开源代码库与模型权重速查

| 项目 | 定位与所属技术族 | 官方代码与权重 |
|---|---|---|
| **SenseNova-Loop-9B** | 开放 9B 多模态循环解码器（`4+24×2+4`，双流 mHC）· `F03/F04` | [OpenSenseNova/SenseNova-Loop](https://github.com/OpenSenseNova/SenseNova-Loop) · [HF 权重](https://huggingface.co/sensenova/SenseNova-Loop-9B) |
| **Dory1.0-4B** | 弹性深度 nGPT + 末轮历史 KV 保留 · `F08/F06` | [arXiv:2611.03998v1](https://arxiv.org/abs/2611.03998v1) · [HF BF16 权重](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16) |
| **Ouro (LoopLM)** | 熵正则化自适应退出循环语言模型（1.4B / 2.6B）· `F06/F03` | [项目主页](https://ouro-llm.github.io/) · [HF 权重](https://huggingface.co/ByteDance/Ouro-2.6B) |
| **LoopTitan** | 等预算非循环 MoE 严格对照与 17 个预训练检查点 · `F04/F05` | [datamllab/LoopTitan](https://github.com/datamllab/LoopTitan) · [arXiv:2611.34821v1](https://arxiv.org/abs/2611.34821v1) |
| **2DSD** | Token 轴 + 深度轴二维精确投机解码 · `F08` | [SqueezeAILab/2DSD](https://github.com/SqueezeAILab/2DSD) · [arXiv:2612.35772v2](https://arxiv.org/abs/2612.35772v2) |
| **Looped-KV** | KV 读/写策略解耦与 `RTR-RO` vLLM 前缀等价类 · `F08` | [ElementQi/looped-kv](https://github.com/ElementQi/looped-kv) · [arXiv:2612.41143v1](https://arxiv.org/abs/2612.41143v1) |
| **LoopedWSP** | LLM 编译 20K 循环权重求解超长算法推理 · `F02/F11` | [mbzuai-oryx/LoopedWSP](https://github.com/mbzuai-oryx/LoopedWSP) · [arXiv:2612.41432v1](https://arxiv.org/abs/2612.41432v1) |
| **ACE Music v1 Flash** | 首个 1.95B 弹性循环 Transformer 流式文生歌模型 · `F12/F06` | [acemusic.ai](https://acemusic.ai/acemusic-v1-flash/) · [arXiv:2612.40640v1](https://arxiv.org/abs/2612.40640v1) |
| **SelfLoop-RL** | Ouro-1.4B/2.6B 与冻结 Qwen4-35B-A3B 长度奖励 RL · `F09/F07` | [shibing624/selfloop-rl](https://github.com/shibing624/selfloop-rl) · [HF 35B-A3B 适配器](https://huggingface.co/shibing624/SelfLoop-Qwen4-35B-A3B) |
| **SinkLoop** | 保护注意力汇的浅层预填充 KV 复用（Triton 算子）· `F08` | [Joey-Zhang04/SinkLoop](https://github.com/Joey-Zhang04/SinkLoop) · [arXiv:2612.26528v2](https://arxiv.org/abs/2612.26528v2) |
| **Concertina** | 教师层原地折叠共享 + 逐 token 门控 LoRA 蒸馏 · `F07/F03` | [myboker/concertina](https://github.com/myboker/concertina) · [arXiv:2611.18113v1](https://arxiv.org/abs/2611.18113v1) |
| **Reversal Blocking** | 31 款模型 CoT 可监控性下界实验与适配器 · `F10/F02` | [smart-pigsy/reversal-blocking-cot](https://github.com/smart-pigsy/reversal-blocking-cot) · [arXiv:2612.38583v1](https://arxiv.org/abs/2612.38583v1) |
| **MoLT** | 跨轮 KV 记忆（`MoLT-KV` / `U-MoLT`）· `F08/F03` | [hustvl/MoLT](https://github.com/hustvl/MoLT) · [arXiv:2611.34923v1](https://arxiv.org/abs/2611.34923v1) |
| **TALA** | Token 锚定潜在注意力（`12×` KV 压缩）· `F08` | [ddshif/TALA](https://github.com/ddshif/TALA) · [arXiv:2611.39694v2](https://arxiv.org/abs/2611.39694v2) |
| **LoopAhead / FlashLoop** | 免训练前瞻投机（`LoopAhead`）与稀疏惰性更新（`FlashLoop`）· `F08` | [whucs21Mzy/loopahead](https://github.com/whucs21Mzy/loopahead) · [Superone77/FlashLoop](https://github.com/Superone77/FlashLoop) |
| **LoopViM** | 面向多视角 3D 重建的紧凑持久视觉工作记忆 · `F12/F08` | [Inception3D/LoopViM](https://github.com/Inception3D/LoopViM) · [arXiv:2612.11715v2](https://arxiv.org/abs/2612.11715v2) |
| **Looped DeepSeek-V4.1** | `31.5M` 冻结 552B 底座解码器适配器 + `vLLM` CUDA Graph 插件 · `F07/F08` | [jasontitus/mlx-stq-trainer](https://github.com/jasontitus/mlx-stq-trainer) · [评测套件](https://github.com/jasontitus/dsv41-loop-eval) · [HF 适配器](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) |
| **Huginn-0125 / MoR** | 3.5B `Prelude-Core-Coda` 预训练与 NeurIPS 2025 token 路由 · `F03/F06` | [seal-rg/recurrent-pretraining](https://github.com/seal-rg/recurrent-pretraining) · [raymin0223/mixture_of_recursions](https://github.com/raymin0223/mixture_of_recursions) |
| **Awesome-Looped-Transformers** | 独立综述 `arXiv:2611.35712v2` 官方配套 109 篇文献库 · `F01` | [ngocdaobao/Awesome-Looped-Transformers](https://github.com/ngocdaobao/Awesome-Looped-Transformers) · [arXiv:2611.35712v2](https://arxiv.org/abs/2611.35712v2) |

## 使用 AI Skill（`atlas-maintain`）自动日常更新与重构

本仓库内置了面向 AI 编程智能体的自动化维护技能 **[`.github/skills/atlas-maintain/SKILL.md`](.github/skills/atlas-maintain/SKILL.md)**，配套零外部依赖的论文/仓库检索脚本（[`scripts/discover_latest.py`](scripts/discover_latest.py)）与全链路校验 CI（[`.github/workflows/ci.yml`](.github/workflows/ci.yml)）。下次需要日常更新最新论文/仓库、做全局重构并在验证通过后自动 `git commit && git push` 发布时，直接让 AI 调用该 Skill 即可：

### 1. GitHub Copilot（VS Code / Copilot CLI）开箱即用

Copilot 会自动发现仓库内 `.github/skills/` 目录下的 Skill。打开本仓库后直接发送：

```text
使用 atlas-maintain skill 执行 loop-transformer-atlas 的日常更新与全局 refactor。
```

也可以按需指定单一模式：

- **仅增量拉取最新论文与仓库：** `使用 atlas-maintain（mode: update）检索并合入上次截止日期后的新 Loop Transformer 论文与开源仓库。`
- **为指定论文新增双语长篇精读：** `使用 atlas-maintain（mode: deep-dive）为 arXiv:<编号> 撰写中英双语精读并注册到网页专栏。`
- **仅做全局审视与工程重构：** `使用 atlas-maintain（mode: refactor）审计并优化仓库结构、交互网页、构建脚本与 CI。`

### 2. 在 Claude Code / Codex / Cursor 中复用或全局安装

直接在对话中引用 `@.github/skills/atlas-maintain/SKILL.md`，或软链到个人全局 Skill 目录：

```sh
ln -s "$PWD/.github/skills/atlas-maintain" ~/.copilot/skills/atlas-maintain
```

### 3. 配套命令行工具（支持人工或定时运行）

```sh
# 1. 自动检索上次截止日之后的未收录 arXiv 论文与活跃 GitHub 仓库（自动去重）
npm run discover -- --since 2026-12-21 --include-github

# 2. 一键重新编译双语案例手册、图解综述 HTML 与站内精读阅读器 JSON
npm run build

# 3. 执行全套 Schema、清单哈希、双语字段与链接完整性校验（与 GitHub Actions CI 一致）
npm run check

# 4. 本地预览静态交互网站：http://127.0.0.1:8000/?lang=zh
npm run serve
```

## 收录边界与复用

综述的主索引是定格于 `2026-11-26` 的 **376 篇、F01–F13 十三族**，配合持续更新至 `2026-12-28` 的 **58 条综述后**前沿增量（`data/updates.mjs`）。交互地图的 **56 条案例、A–F 六个阅读视角**用于对照机制；333 条种子索引用于检索，各集合存在重叠，不能相加。[归档差异与图源](survey/README.md) · [检索与失效链接](EVIDENCE.md) · [更新日志](CHANGELOG.md) · [贡献与本地运行](CONTRIBUTING.md) · [引用](CITATION.cff) · [许可](LICENSE)。
