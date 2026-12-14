<p align="center"><a href="README.md">English</a> · <b>简体中文</b></p>

<p align="center"><a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh"><img width="64" src="assets/mark.svg" alt="循环 Transformer 图谱标志"></a></p>

<p align="center">
  <a href="https://github.com/hyfine/loop-transformer-atlas/actions/workflows/ci.yml"><img src="https://github.com/hyfine/loop-transformer-atlas/actions/workflows/ci.yml/badge.svg" alt="Atlas CI"></a>
  <a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh"><img src="https://img.shields.io/badge/在线交互图谱-GitHub_Pages-0e7490" alt="在线交互图谱"></a>
  <a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library/all/frontier"><img src="https://img.shields.io/badge/前沿增量-更新至_2026--12--14-d97706" alt="更新至 2026-12-14"></a>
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
| 检索综述后新增论文与仓库 | [综述后前沿增量库](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library/all/frontier)：按 `F01–F13` 技术族检索全部 22 条 11 月 26 日之后的新论文、综述、模型发布与已核验代码库。 |
| 对照 §7.3 的模型原图 | [GLM-5.4](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/glm) · [SenseNova-Loop-9B](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/sense) · [Dory1.0-4B](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/dory) · [Ouro](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/ouro) · [MoLT](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#models/molt)。可放大原图，就地展开该模型的综述原文与图注，再核对实验条件。SenseNova 另附轮数扩展实验图。 |
| 跟踪一次代表性计算流程 | [A · 共享层能做什么](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/A) · [B · 训练循环模型](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/B) · [C · 决定循环几轮](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/C) · [D · 给已有模型加循环](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/D) · [E · 降低循环推理开销](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/E) · [F · 细化图、动作或世界状态](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#lab/F) |
| 寻找论文、实现与权重 | [检索文献库](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library) · [一手资料手册](docs/routes.zh.md) · [逐链接访问记录](data/visits.csv) |

## 前沿手记 · 更新至 2026 年 12 月 14 日

持续追踪 11 月 26 日图解综述定格快照之后的 **22 条综述后**新论文、独立综述、模型发布与已核验开源仓库。[**在网页论文库按技术族浏览全部 22 条增量 →**](https://hyfine.github.io/loop-transformer-atlas/?lang=zh#library/all/frontier) · [结构化数据源（`data/updates.mjs`）](data/updates.mjs)

| 公开日期 | 进展 | 为什么值得看 |
|---|---|---|
| 12 月 11 日 | [Refusal Beyond Training Depth（`arXiv:2612.18672v1`）](https://arxiv.org/abs/2612.18672v1) · [FlashLoop 开源代码](https://github.com/Superone77/FlashLoop) | 揭示超出训练深度后拒绝表征与拒绝行为的解离（`SafeLoop` 在 Ouro-1.4B 的 `6×` 深度恢复 `+29 pp` 有效拒绝率）；同日 `FlashLoop` 公开免训练惰性更新与 KV 残差量化代码。 |
| 12 月 10 日 | [Depth Without Composition（`arXiv:2612.17704v1`）](https://arxiv.org/abs/2612.17704v1) · [LoopExit（`arXiv:2612.17080v1`）](https://arxiv.org/abs/2612.17080v1) | 在 Ouro/Huginn 52,827 条事实查询上证实：加轮仍从提示词重算而无法完成隐式两跳组合。系统侧 `LoopExit` 中段退出预填充，128K TTFT 提速 `1.92–1.98×` 并验证至 69B 循环 MoE。 |
| 12 月 9 日 | [MixLoop（`arXiv:2612.15467v1`）](https://arxiv.org/abs/2612.15467v1) · [DMO（`arXiv:2612.14712v1`）](https://arxiv.org/abs/2612.14712v1) · [LoopDAS（`arXiv:2612.15005v1`）](https://arxiv.org/abs/2612.15005v1) | `MixLoop` 以分深度 LoRA + 轮级调度实现异构预算并发 `2.36×` 吞吐；`DMO` 直接优化深度退出有限混合 NLL；`LoopDAS` 以增量激活稀疏在 A100 实现 `1.23–1.46×` 提速。 |
| 12 月 8 日 | [MiMiMo（`arXiv:2612.13385v1`）](https://arxiv.org/abs/2612.13385v1)（[中文](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.zh.md)／[EN](deep-dives/2026-12-mimimo/MiMiMo-Deep-Dive.en.md)）· [Depth Is Not Enough（`arXiv:2612.12889v1`）](https://arxiv.org/abs/2612.12889v1) · [Frozen-KV 理论（`arXiv:2612.12433v1`）](https://arxiv.org/abs/2612.12433v1) | 小米首次 700B MoE 受控循环实验（`+0.74%` 参数追平 `+38%` 深度升级、验证 Loss `-11%`、Token `-11%–36%`）；同期两篇理论/诊断工作精确划定了操作数定位外推极限与冻结 KV 通信复杂度下界。 |
| 12 月 1–4 日 | [Looped DeepSeek-V4.1（`v4.1`）](deep-dives/2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md) · [Looped CED（`arXiv:2611.13378`）](https://arxiv.org/abs/2611.13378) · [CED-Loop（`arXiv:2612.07005`）](https://arxiv.org/abs/2612.07005v1) | 非对称 CED 上的正交循环方案：552B 冻结底座 `31.5M` 适配器（`vLLM` CUDA Graph）、编码器 `Looped CED`（`T=8` 压降全局 KV `36.8×`）与 `CED-Loop` 解码权重压缩；另见 12 月 2 日 [浅层奖励微调外推](https://arxiv.org/abs/2612.03067v1) 与 [DLA](https://arxiv.org/abs/2612.02990v2)。 |
| 11 月 26–29 日 | [TALA（`arXiv:2611.39694v2`）](https://arxiv.org/abs/2611.39694v2) · [LoopAhead（`arXiv:2611.40037v1`）](https://arxiv.org/abs/2611.40037v1) · [Looped-WAM（`arXiv:2611.36219v1`）](https://arxiv.org/abs/2611.36219v1) | `TALA` 全层全轮共享词嵌入基础潜向量（`12×` KV 压缩、1.2B/100B token 省 `46.7%` FLOPs）；`LoopAhead` 免训练前瞻自投机提速 `3.75–7.97×`；`Looped-WAM` 将自适应深度引入机器人世界动作模型。 |
| 11 月 17–25 日 | [MoLT（`arXiv:2611.34923v1`）](https://arxiv.org/abs/2611.34923v1) · [GLM-5.4](https://z.ai/blog/glm-5.4) · [LoopRes v3](https://arxiv.org/abs/2611.31094v3) · [SenseNova-Loop-9B](https://github.com/OpenSenseNova/SenseNova-Loop) · [LoopCache](https://arxiv.org/abs/2611.24301v1) | 跨轮 KV 记忆（`MoLT`）、28 层门控继续训练（`GLM-5.4`）、可学习跨轮残差（`LoopRes v3`）、开放双流 mHC 解码器（`SenseNova-Loop-9B`）与轮换 KV 调度（`LoopCache`）。 |

**值得记住的一组对照：** [Huginn](https://arxiv.org/html/2502.05171v2) 对*同一个检查点*增加推理深度，从 4 轮到 32 轮，ARC-Easy 从 49.07 升至 69.91。[LoopCoder-v2](https://arxiv.org/html/2606.18023v1) 的一至三轮是*分别训练的配置*，SWE-bench Verified 为 43.0 → 64.4 → 27.6。两项研究改变的实验变量不同，不能据此推出通用最优轮数。

## 已核验开源代码库与模型权重速查

| 项目 | 定位与所属技术族 | 官方代码与权重 |
|---|---|---|
| **SenseNova-Loop-9B** | 开放 9B 多模态循环解码器（`4+24×2+4`，双流 mHC）· `F03/F04` | [OpenSenseNova/SenseNova-Loop](https://github.com/OpenSenseNova/SenseNova-Loop) · [HF 权重](https://huggingface.co/sensenova/SenseNova-Loop-9B) |
| **Dory1.0-4B** | 弹性深度 nGPT + 末轮历史 KV 保留 · `F08/F06` | [arXiv:2611.03998v1](https://arxiv.org/abs/2611.03998v1) · [HF BF16 权重](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16) |
| **Ouro (LoopLM)** | 熵正则化自适应退出循环语言模型（1.4B / 2.6B）· `F06/F03` | [项目主页](https://ouro-llm.github.io/) · [HF 权重](https://huggingface.co/ByteDance/Ouro-2.6B) |
| **MoLT** | 跨轮 KV 记忆（`MoLT-KV` / `U-MoLT`）· `F08/F03` | [hustvl/MoLT](https://github.com/hustvl/MoLT) · [arXiv:2611.34923v1](https://arxiv.org/abs/2611.34923v1) |
| **TALA** | Token 锚定潜在注意力（`12×` KV 压缩）· `F08` | [ddshif/TALA](https://github.com/ddshif/TALA) · [arXiv:2611.39694v2](https://arxiv.org/abs/2611.39694v2) |
| **LoopAhead** | 免训练前瞻引导块波前自投机解码 · `F08` | [whucs21Mzy/loopahead](https://github.com/whucs21Mzy/loopahead) · [arXiv:2611.40037v1](https://arxiv.org/abs/2611.40037v1) |
| **FlashLoop** | 免训练跨轮 token 稀疏惰性更新与 KV 残差量化 · `F08/F07` | [Superone77/FlashLoop](https://github.com/Superone77/FlashLoop) · [arXiv:2609.29812](https://arxiv.org/abs/2609.29812) |
| **Looped DeepSeek-V4.1** | `31.5M` 冻结 552B 底座解码器适配器 + `vLLM` CUDA Graph 插件 · `F07/F08` | [jasontitus/mlx-stq-trainer](https://github.com/jasontitus/mlx-stq-trainer) · [评测套件](https://github.com/jasontitus/dsv41-loop-eval) · [HF 适配器](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) |
| **Huginn-0125** | 3.5B 循环深度预训练（`Prelude-Core-Coda`）· `F03` | [seal-rg/recurrent-pretraining](https://github.com/seal-rg/recurrent-pretraining) · [HF 权重](https://huggingface.co/tomg-group-umd/huginn-0125) |
| **Mixture-of-Recursions** | Token 级递归深度路由（NeurIPS 2025）· `F06` | [raymin0223/mixture_of_recursions](https://github.com/raymin0223/mixture_of_recursions) · [arXiv:2507.10524](https://arxiv.org/abs/2507.10524) |
| **RLT** | 并行因果编码器 + 逐 token 状态反馈解码器 · `F03/F02` | [yifanzhang-pro/recurrent-looped-tranformer](https://github.com/yifanzhang-pro/recurrent-looped-tranformer) · [arXiv:2610.07591v2](https://arxiv.org/abs/2610.07591v2) |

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
npm run discover -- --since 2026-12-08 --include-github

# 2. 一键重新编译双语案例手册、图解综述 HTML 与站内精读阅读器 JSON
npm run build

# 3. 执行全套 Schema、清单哈希、双语字段与链接完整性校验（与 GitHub Actions CI 一致）
npm run check

# 4. 本地预览静态交互网站：http://127.0.0.1:8000/?lang=zh
npm run serve
```

## 收录边界与复用

综述的主索引是定格于 `2026-11-26` 的 **376 篇、F01–F13 十三族**，配合持续更新至 `2026-12-14` 的 **22 条综述后**前沿增量（`data/updates.mjs`）。交互地图的 **44 条案例、A–F 六个阅读视角**用于对照机制；333 条种子索引用于检索，各集合存在重叠，不能相加。[归档差异与图源](survey/README.md) · [检索与失效链接](EVIDENCE.md) · [更新日志](CHANGELOG.md) · [贡献与本地运行](CONTRIBUTING.md) · [引用](CITATION.cff) · [许可](LICENSE)。
