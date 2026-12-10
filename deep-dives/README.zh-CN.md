<p align="center"><a href="README.md">English</a> · <b>简体中文</b> · <a href="../README.zh-CN.md">Atlas 首页</a> · <a href="https://hyfine.github.io/loop-transformer-atlas/?lang=zh#deep-dives">网页版精读索引 →</a></p>

# 论文精读专栏 · Loop Transformer Atlas

本目录专门收录对重要及最新 **Loop Transformer 论文与旗舰模型**的长篇证据驱动深度解析（独立于 2026 年 11 月 26 日定格归档的 376 篇图解综述主库，可持续增量扩展）。

每篇论文独立成册（`YYYY-MM-<slug>/`），包含中英双语全文、直接提取自原论文的高清图表及出处清单（`figures/SOURCES.md`）、完整数值账本，以及放回本图谱 `F01–F13` 体系的横向对比。

## 已收录论文精读

| 发布日期 | 模型 / 论文 | 机构与规模 | 所属技术族 / 视角 | 阅读版本 | 原始来源 | 一句话核心贡献 |
|---|---|---|---|---|---|---|
| **2026-12-08** | **[MiMiMo](2026-12-mimimo/README.md)** — *Scaling Looped Language Models: Regularization and Efficiency in Depth* | 小米 LLM-Core & 上海交大 · **708.9B MoE**（24B 激活，HySparse2） | `F04`（兼 `F03`/`F07`）· `B` / `D` | [简体中文](2026-12-mimimo/MiMiMo-Deep-Dive.zh.md) · [English](2026-12-mimimo/MiMiMo-Deep-Dive.en.md) · [10 张原图](2026-12-mimimo/figures/SOURCES.md) | [arXiv:2612.13385v1](https://arxiv.org/abs/2612.13385v1) | 在 700B Self-Decoder `L2–L23` 上验证 **Expert-Tied Loop**（仅 `+0.74%` 参数），追平 `+38%` 深度升级、对多轮重复数据展现显著结构自正则化（验证 Loss `-11%`），并减少 `11%–36%` Agent 生成 Token。 |
| **2026-12-04** | **[Looped DeepSeek-V4.1](2026-12-looped-deepseek-v4.1/README.md)** — *552B 非对称 CED 架构上的两条正交循环路线* | 社区开源（`v4.1`）& UCSD/清华/南大（`Looped CED`）· **552B MoE**（16B/8B 激活） | `F07` / `F08` · `D` / `E` | [简体中文](2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.zh.md) · [English](2026-12-looped-deepseek-v4.1/Looped-DeepSeek-V4.1-Deep-Dive.en.md) · [4 张架构/原图](2026-12-looped-deepseek-v4.1/figures/SOURCES.md) | [技术博客](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/) · [arXiv:2611.13378](https://arxiv.org/abs/2611.13378) | 对照冻结 552B 底座解码器中段适配器（`31.5M` 参数，`0.0057%`）与编码器原生 `Looped CED` 末轮 KV 共享（`T=8` 全局 KV 降 `36.8×`）。 |

## 后续新增论文精读的目录规范

```text
deep-dives/
  README.md                  # 英文总目录
  README.zh-CN.md            # 中文总目录（本文件）
  TEMPLATE.md                # 后续新增论文精读的标准结构与核验清单
  YYYY-MM-<slug>/            # 每篇新论文一个独立自包含目录
    README.md                # 中英速览卡与核心数值表
    <Slug>-Deep-Dive.zh.md   # 中文深度讲解全文
    <Slug>-Deep-Dive.en.md   # 英文深度讲解全文
    figures/
      fig1_....png           # 原论文高清矢量渲染/裁剪图
      SOURCES.md             # 原图编号、PDF 页码、arXiv 版本与出处声明
```

### 新增一篇论文精读只需 3 步

1. **创建 `deep-dives/YYYY-MM-<slug>/`**：参考 [`TEMPLATE.md`](TEMPLATE.md) 提取原论文图片、撰写 `figures/SOURCES.md` 与中英双语精读文档（锚点使用显式 `<a id="..."></a>` 以通过自动校验）。
2. **在 [`../data/deep-dives.mjs`](../data/deep-dives.mjs) 追加一条元数据**：网页版 `#deep-dives` 栏目与首页精选卡片将自动渲染，无需修改 HTML/JS。
3. **编译网页阅读器并运行自动化核验**：同步更新本目录索引及根 `README.md` / `README.zh-CN.md`，执行 `python3 scripts/build_deep_dives.py && node scripts/check-deep-dives.mjs` 生成站内全文数据并确认所有链接、锚点、图片和双语字段无误后提交推送。
