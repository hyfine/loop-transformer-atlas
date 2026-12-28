# Six routes through recurrent depth

[简体中文](routes.zh.md) · [Reading guide](guide.en.md)

The animated paths are original explanatory diagrams. Each follows one named representative; the other records show where the analogy breaks. Dates are those of the indexed preprint or public release.

<a id="route-a"></a>

## A · What can sharing do?

What can the same layer learn or compute when applied repeatedly?

**Classification cue:** Look for a tied-versus-untied control, a constructive proof, or a test on longer inputs. The object of study is the shared rule itself.

**Worked path: Universal Transformer.** [Play the diagram](https://hyfine.github.io/loop-transformer-atlas/#lab/A)

1. **Encode positions** — Represent all sequence positions together. Depth is an iteration index, not a new token.
2. **Attend globally** — Each position reads the current states of visible positions. Position and step signals distinguish where and when.
3. **Apply transition** — Update every active state with the same transition parameters used on the last visit.
4. **Read positions** — After the fixed budget, read the refined representations. The ACT variant can finish different positions at different depths.

**Feedback edge:** updated states → attend again.

UT makes the iterative rule learnable. The programmable-computer construction instead writes the rule into the weights; the distinction is learning versus expressibility.

### Universal Transformer

2018-07 · ICLR 2019 · [arxiv.org](https://arxiv.org/abs/1807.03819) · [openreview.net](https://openreview.net/forum?id=HyzdRiR9Y7) · [github.com](https://github.com/tensorflow/tensor2tensor)

Every position attends to the sequence, then the same transition acts again on the revised states. A depth signal distinguishes visits; optional ACT lets positions finish separately.

**Evidence boundary:** Parallel over positions within a pass does not mean parallel over dependent passes.

### Recurrent stacking

2018-07 · AAAI 2019 · [arxiv.org](https://arxiv.org/abs/1807.05353) · [ojs.aaai.org](https://ojs.aaai.org/index.php/AAAI/article/view/4590)

Train a translation model in which six applications of one layer replace six distinct layers. The experiment isolates a storage question: how close can the compact translator get?

**Evidence boundary:** Fixed reuse during training and inference does not license extra test-time depth.

### ALBERT

2019-09 · ICLR 2020 · [arxiv.org](https://arxiv.org/abs/1909.11942)

Cross-layer sharing reduces encoder parameters; factorized embeddings address a different part of the parameter budget.

**Evidence boundary:** A compression baseline, not evidence that a pretrained encoder improves if run for more steps.

### Programmable computers

2023-01 · ICML 2023 · [arxiv.org](https://arxiv.org/abs/2301.13196) · [proceedings.mlr.press](https://proceedings.mlr.press/v202/giannou23a.html)

Constructed weights implement an instruction interpreter. The input encodes memory and instructions, so the same small machine can execute a longer program by running longer.

**Evidence boundary:** An existence construction is not evidence that gradient descent discovers this interpreter on natural text.

### Learning algorithms in context

2023-11 · ICLR 2024 · [arxiv.org](https://arxiv.org/abs/2311.12424)

On in-context data-fitting tasks, the authors find comparable performance to untied Transformers with under 10% of the parameters. Reusing the update fits the iterative nature of estimation.

**Evidence boundary:** Parameter count on controlled regression tasks is not total compute or open-domain language quality.

### Length generalization

2024-09 · ICLR 2025 · [arxiv.org](https://arxiv.org/abs/2409.15647)

Learn a reusable step on tasks with known iterative solutions. Longer inputs can be handled by running the learned step more often instead of learning new layers.

**Evidence boundary:** Input-length extrapolation, extra inference depth and general reasoning are three separate claims.

### Timestep encoding

2024-10 · ICML 2025 · [arxiv.org](https://arxiv.org/abs/2410.01405) · [proceedings.mlr.press](https://proceedings.mlr.press/v267/xu25x.html)

An approximation analysis motivates loop-dependent scales: the same weights can behave differently when told which visit they are on.

**Evidence boundary:** An approximation-rate result is about representable functions, not a guarantee about a trained checkpoint.

### Depth Is Not Enough

2026-12-08 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.12889v1)

On a DAG compositional task ladder from prefix scans to arithmetic trees, looped Transformers extrapolate only at fixed operand offsets and fail once operand positions vary; restricting attention to true operand positions repairs extrapolation while adding iterations does not.

**Evidence boundary:** Evaluated on synthetic algorithmic ladders (including a 3.5B pretrained looped model); isolates syntax-inference failure rather than measuring broad natural-language reasoning.

### Depth Without Composition

2026-12-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.17704v1)

Across 52,827 real-fact queries on Ouro-1.4B/2.6B and Huginn-3.5B, extra loops boost single-hop accuracy yet fail latent two-hop composition: causal interventions show each loop recomputes from prompt tokens rather than chaining the prior loop’s bridge entity state.

**Evidence boundary:** Characterizes current open pretrained looped checkpoints and synthetic fictional fine-tuning; does not prove latent two-hop composition is impossible under new training objectives.

### Cover-Text Latent CoT

2026-12-19 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.32448v1)

Distilling Dory-4B with first-loop input injection and last-loop KV memory solves 10–40-step sequential arithmetic under unrelated English cover text (44–45% vs 0% without CoT) with 99–100% intermediate recovery via J-lens, whereas per-loop KV fails to learn it.

**Evidence boundary:** Measures ease of learning silent latent reasoning under explicit training pressure on synthetic arithmetic, not spontaneous covert computation in standard checkpoints.

### LoopedWSP

2026-12-24 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.41432v1) · [github.com](https://github.com/mbzuai-oryx/LoopedWSP)

LLM writes a single deterministic algorithmic step directly into a 20K-weight looped Transformer block: solves 100% of Maze-Hard (vs 0% for gradient descent even at 16× width) and extrapolates to 100,000×100,000 mazes across nine benchmarks for $1–$37 each.

**Evidence boundary:** Constructive weight-space compilation for known deterministic algorithms, not evidence that SGD discovers these weights on natural text.

---

<a id="route-b"></a>

## B · Build a looped model

How do you design and train a model around a repeated block?

**Classification cue:** Look for a model architecture or pretraining recipe: where the loop sits, how its state is initialized, or how it learns at scale. Starting from an existing non-looped checkpoint is the defining contrast with D.

**Worked path: Huginn-0125.** [Play the diagram](https://hyfine.github.io/loop-transformer-atlas/#lab/B)

1. **Prelude** — Encode the prompt once into a conditioning signal. Keep it available to the recurrent core.
2. **Inject input** — Combine the conditioning signal with the current recurrent state; do not overwrite the prompt with the last estimate.
3. **Shared core** — Apply the same block to form the next state. During training, sampled unroll lengths expose the core to different budgets.
4. **Coda + head** — At the chosen depth a separate coda maps the state to next-token logits. No intermediate word has to be emitted.

**Feedback edge:** state + original signal → next visit.

Huginn revisits a block (ABAB); Loopie revisits each layer before moving on (AABB). With nonlinear layers these compute different functions even at identical depth.

### Sparse UT

2023-10 · EMNLP 2023 · [arxiv.org](https://arxiv.org/abs/2310.07096) · [aclanthology.org](https://aclanthology.org/2023.emnlp-main.12/)

Sparse experts let a shared transition access more stored capacity without activating every expert on every pass.

**Evidence boundary:** Routing experts is a choice of computation, not itself a choice of how many passes to run.

### MoEUT

2024-05 · NeurIPS 2024 · [arxiv.org](https://arxiv.org/abs/2405.16039) · [proceedings.nips.cc](https://proceedings.nips.cc/paper_files/paper/2024/file/321387ba926b8e58d3591c0aeb52ffc2-Paper-Conference.pdf)

Repeat groups of expert layers, with specialized attention and normalization. Increasing available experts need not increase every token’s path by the same amount.

**Evidence boundary:** The grouped design, sparse routing and normalization change together; not a test of weight sharing alone.

### Huginn-0125

2025-02 · arXiv · [arxiv.org](https://arxiv.org/abs/2502.05171v2) · [github.com](https://github.com/seal-rg/recurrent-pretraining) · [huggingface.co](https://huggingface.co/tomg-group-umd/huginn-0125)

A prelude encodes the prompt; the recurrent core reads that conditioning signal as it updates its state. Sampled training depths prepare one 3.5B checkpoint for different inference budgets.

**Evidence boundary:** Table 1 holds the checkpoint fixed; Table 4 also contains a 0.18T-token baseline. Do not compare that baseline to the 0.8T run as equal-data training.

### Loopie

2026-07 · arXiv · [arxiv.org](https://arxiv.org/abs/2607.16051v3) · [huggingface.co](https://huggingface.co/zitian-gao/Loopie-20B-A2B-preview)

Run each MoE layer twice before moving to the next. Spend the memory headroom on a larger microbatch and a wider model while matching measured optimizer-step time.

**Evidence boundary:** The selected design has a 1.42× analytical block-work proxy (Table 1). Matched wall time is not matched FLOPs or matched serving latency.

### SMELT

2026-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2609.01343v3)

Repeat the middle half twice; redesign the MoE comparator to closely match per-token FLOPs, non-embedding parameters and KV. Fit loss versus training compute separately.

**Evidence boundary:** 6.8–18.0% training-FLOP savings describe the fitted compute-optimal frontier, not measured inference speed.

### SenseNova-Loop Preview

2026-10-31 · Release · [github.com](https://github.com/OpenSenseNova/SenseNova-Loop) · [huggingface.co](https://huggingface.co/sensenova/SenseNova-Loop-9B-Preview)

The preview exposed weights and a looped multimodal decoder before the November release.

**Evidence boundary:** The preview and final release are two events of one model line; do not pool their benchmark values.

### ARLoop

2026-11-03 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.05234) · [huggingface.co](https://huggingface.co/osunlp/ARLoop-1.2B)

Let each layer attend over recent residual states in depth. A window can be better than the full history; the 1.2B model was pretrained at three recurrences on 0.5T tokens.

**Evidence boundary:** Attention across depth is distinct from attention across token positions; comparisons to other checkpoints change more than one variable.

### SenseNova-Loop-9B

2026-11-17 · Release · [github.com](https://github.com/OpenSenseNova/SenseNova-Loop) · [huggingface.co](https://huggingface.co/sensenova/SenseNova-Loop-9B) · [huggingface.co · config](https://huggingface.co/sensenova/SenseNova-Loop-9B/blob/main/config.json)

A 32-layer decoder executes its 24 middle layers twice. Two residual streams exchange information through manifold-constrained hyper-connections; the total is 56 layer executions.

**Evidence boundary:** The published 4 + 24×2 + 4 layout explains effective depth, not the speed or parameter count of an untied 56-layer decoder.

### Shallow Training, Deep Gains

2026-12-02 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.03067v1)

Across Looped-DiT, Ouro, Dory, Huginn, SenseNova-Loop and LoopVL, reward fine-tuning at shallow depths outperforms full-depth training under matched training-time budgets and transfers gains to deeper deployment passes.

**Evidence boundary:** Requires shallow-pass rollouts to provide informative reward signals; when shallow outputs collapse, shallow reward fine-tuning loses leverage.

### MiMiMo

2026-12-08 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.13385v1)

First controlled 700B MoE looping study (708.9B HySparse2): repeating self-decoder L2–L23 while tying only the 384 routed experts (+0.74% params) matches +38% depth upcycling on three agent benchmarks, lowers repeated-data val loss by 11% and cuts rollout tokens by 11%–36%.

**Evidence boundary:** Equal-token (not equal-FLOPs) vs vanilla (69 vs 47 layer executions); fixed T=2; serving latency and Pass-1 global KV memory are not benchmarked.

### SelfLoop-RL

2026-12-17 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.28220v1) · [github.com](https://github.com/shibing624/selfloop-rl) · [huggingface.co](https://huggingface.co/shibing624/SelfLoop-Qwen4-35B-A3B)

Disentangles accuracy-gaining vs token-saving problems under length-rewarded RL on Ouro-1.4B/2.6B and frozen-backbone Qwen4-35B-A3B recurrence adapters: at 4K tokens on MATH-500, 110 problems drive +18.64 pp gain while 390 provide 72% of saved tokens.

**Evidence boundary:** At 16K budget, Ouro-2.6B saves 31.7% tokens yet scores 1.8 points lower—showing short-budget accuracy gains do not automatically survive larger budgets.

### LoopTitan

2026-11-25 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.34821v1) · [github.com](https://github.com/datamllab/LoopTitan)

Matched-budget non-revisit MoE controls (17 open checkpoints) show looped MoE pretraining gains come mainly from trading experts for depth and residual scaling under AdamW; under Muon, non-looped LoopTitan-Base matches the strongest looped recipe without parameter revisit.

**Evidence boundary:** Isolates matched-budget pretraining revisit; does not contradict multi-epoch post-training regularization (MiMiMo) or inference-time elastic depth.

### Marlin

2026-12-23 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.39723v1)

Parameter-free recurrent KV memory projects loop-exit hidden states onto the input embedding manifold via differentiable soft decoding and writes them into virtual prefix KV slots, raising unseen zero-leakage two-hop accuracy from 0.0% to 95.5–99.6% across four open looped LMs (6.3–7.0× faster than 24-token CoT on H100).

**Evidence boundary:** Needs brief post-hoc fine-tuning and documents remaining boundaries on GSM8K, CRUXEval, low-data Greek, and unmasked Wikipedia swaps.

---

<a id="route-c"></a>

## C · Choose the depth

Who decides which inputs or tokens should get another pass?

**Classification cue:** Look for a stop rule, token router or externally specified budget. Merely running an experiment at several fixed depths is not a depth policy.

**Worked path: Mixture-of-Recursions.** [Play the diagram](https://hyfine.github.io/loop-transformer-atlas/#lab/C)

1. **Active tokens** — Start with live token states. Depth is a token-level resource, not one fixed bill for the whole sequence.
2. **Route tokens** — A lightweight router scores positions for another recursion; a routing policy controls which survive.
3. **Recur on subset** — Execute the shared stack on selected tokens. The cache policy determines which histories they can read.
4. **Collect exits** — Keep the exit representation for finished positions, then form predictions. Routed depth can vary across the same batch.

**Feedback edge:** surviving tokens → route again.

ACT learns halting mass; MoR selects tokens; LoopFormer accepts a budget. To compare them report both mean and tail depths, then measure actual batch latency.

### Adaptive Computation Time

2016-03 · arXiv · RNN · [arxiv.org](https://arxiv.org/abs/1603.08983)

A halting unit accumulates probability until enough internal work has been done for one input step.

**Evidence boundary:** A precursor in recurrent networks, not a Transformer release.

### Mixture-of-Recursions

2025-07 · NeurIPS 2025 · [arxiv.org](https://arxiv.org/abs/2507.10524) · [proceedings.neurips.cc](https://proceedings.neurips.cc/paper_files/paper/2025/file/8b08bbf8b420faa6eeb4020720582ec7-Paper-Conference.pdf) · [github.com](https://github.com/raymin0223/mixture_of_recursions)

A router selects which tokens revisit the shared stack. Restricting attention work and cache entries to the active tokens changes the cost as well as the path.

**Evidence boundary:** In Table 3, 43.1 vs 42.3 average few-shot accuracy is at 16.5×10¹⁸ training FLOPs. Token sparsity alone does not establish device speedup.

### Ouro

2025-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2510.25741) · [huggingface.co](https://huggingface.co/ByteDance/Ouro-2.6B) · [ouro-llm.github.io](https://ouro-llm.github.io/)

Train looped LMs with an entropy-regularized depth-allocation objective and up to 7.7T tokens. The objective teaches intermediate exits to be useful.

**Evidence boundary:** Better manipulation of supplied facts does not imply the capacity to memorize as many independent facts as a larger model.

### LoopFormer

2026-02 · ICLR 2026 · [arxiv.org](https://arxiv.org/abs/2602.11451)

Condition a shared transition on time and step size. A shortcut-consistency loss makes a short trajectory agree with a longer one.

**Evidence boundary:** A budget chosen by a caller is different from a model independently deciding to stop each token.

### Direct Mixture Optimization

2026-12-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.14712v1)

Treats depth exit probabilities and per-depth logits as a finite mixture and minimizes mixture negative log-likelihood directly instead of expected cross-entropy, improving language modeling, adaptive allocation and exit-depth KV reuse fidelity.

**Evidence boundary:** Validated on 80M WikiText-103 and 135M FineWeb-Edu models; large-scale pretraining stability and serving latency remain open.

---

<a id="route-d"></a>

## D · Convert a checkpoint

How can an existing non-looped checkpoint use its layers twice?

**Classification cue:** Look at the starting weights: a frozen wrapper, learned adapters and continued training are different ways of converting an existing model. They do not share the same training cost.

**Worked path: Training-free loops.** [Play the diagram](https://hyfine.github.io/loop-transformer-atlas/#lab/D)

1. **Frozen prefix** — Run the checkpoint normally until a chosen middle window; do not change the trained weights.
2. **Evaluate block** — Evaluate the frozen map on the current state. Subtract the input to isolate its residual displacement.
3. **Damp update** — Move only a fraction of that displacement and evaluate again. This panel illustrates damped Euler, not every solver in the paper.
4. **Original suffix** — Hand the refined state to the original downstream layers. Check whether the output distribution still matches what those layers expect.

**Feedback edge:** new state → recompute displacement.

Training-free damping approximates one residual displacement with smaller steps. Continued-training retrofits such as GLM-5.4 instead teach the checkpoint to use the new path.

### Relaxed recursion

2024-10 · ICLR 2025 · [arxiv.org](https://arxiv.org/abs/2410.20672)

Initialize shared layers from an untied checkpoint. Small per-depth LoRA corrections restore distinctions that strict tying would discard.

**Evidence boundary:** The adapters are distinct parameters; the entire executed function is no longer identical at every depth.

### Retrofitted recurrence

2025-11 · arXiv · [arxiv.org](https://arxiv.org/abs/2511.07384) · [github.com](https://github.com/mcleish7/retrofitting-recurrence) · [huggingface.co](https://huggingface.co/collections/tomg-group-umd/retrofitting-recurrence)

Start from pretrained weights and increase recurrence gradually during adaptation, rather than asking a pretrained model to tolerate the full new depth immediately.

**Evidence boundary:** The reported compute-budget comparison is on mathematics and requires additional training.

### Training-free loops

2026-05 · arXiv · [arxiv.org](https://arxiv.org/abs/2605.23872)

Treat a frozen middle block as a residual update. Take several damped substeps, rather than repeatedly applying the full original displacement.

**Evidence boundary:** Table 3 reports +2.64 percentage points on MMLU-Pro for Qwen3-4B-Instruct. No training does not mean no extra inference work.

### GLM-5.4

2026-11-23 · Publisher report · [z.ai](https://z.ai/blog/glm-5.4)

Z.ai reports continued training of GLM-5 with a 28-layer group run twice, per-pass update gates, reused sparse indices and global KV sharing plus a pass-specific local window.

**Evidence boundary:** The controlled iso-parameter ablation is on a 30B model with about 10% more total training compute; it is not an independent matched-FLOP test of the flagship.

### LoopRes

2026-11-23 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.31094v3)

During adaptation a layer attends to outputs of recent earlier loops. Learned loop keys distinguish similar states; a short residual window discourages bypassing intermediate work.

**Evidence boundary:** This is a trained retrofit. Its comparison against SFT at increased compute is not a training-free gain.

### Looped DeepSeek-V4.1

2026-12-04 · Release · [github.com](https://github.com/jasontitus/mlx-stq-trainer) · [github.com](https://github.com/jasontitus/dsv41-loop-eval) · [huggingface.co](https://huggingface.co/sliderforthewin/Looped-DeepSeek-V4.1-Flash) · [blog.tiltastech.com](https://blog.tiltastech.com/projects/looped-deepseek-v41-recurrent-depth/)

Freezes all 552B weights of DeepSeek-V4.1-Flash and trains a 31.5M (0.0057%) decoder middle-block adapter (L24–L35) that preserves L38–39 DSpark speculative heads and runs inside vLLM CUDA Graphs.

**Evidence boundary:** Full-precision 64k comparison slice has n=53 tasks, so small score gaps lie within statistical noise; community retrofit rather than matched-FLOP pretraining.

### Post-Training Hybrid Loops

2026-12-21 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.35102v1)

Post-training alone trains a gated two-pass middle block on 9B and 27B hybrid LLMs (freezing outer layers): +4.8/+4.7 pp at exact 1,024 thinking tokens; 27B hits 88.3% vs 86.0% at 65K budget with 50% fewer thinking tokens, and shared attention KV on 9B keeps 91% of gain.

**Evidence boundary:** Equal-thinking-token comparisons still spend extra middle-block FLOPs per token; validated at fixed two-pass depth on hybrid backbones.

---

<a id="route-e"></a>

## E · Run loops efficiently

What must wait for the previous pass, and which past states must stay in memory?

**Classification cue:** Look for a changed execution order or key/value (KV) cache policy. The relevant evidence is latency, throughput, memory or a dependency diagram—not just the number of parameters.

**Worked path: LoopCoder-v2.** [Play the diagram](https://hyfine.github.io/loop-transformer-atlas/#lab/E)

1. **Token stream** — Consider adjacent causal positions. A serial loop would wait for each same-position intermediate state.
2. **First pass** — Build contextual features and attention history for the first visit of the shared block.
3. **Offset handoff** — Pass information from an earlier position across the loop boundary. Shared KV and gated window attention supply context for the new pass.
4. **Decode in pipeline** — Overlap work at different positions. The overlap comes with a mismatch: the handoff is not from exactly the position being refined.

**Feedback edge:** earlier position → later pass.

LoopCoder changes dependencies; Dory changes persistent cache contents; LoopCache changes speculative scheduling and cache traffic. All three need separate measurements of bytes, latency and quality.

### Parallel Loop Transformer

2025-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2510.24824)

Offset cross-loop information along sequence positions. A later pass can read information that is already available instead of waiting for the same position to finish.

**Evidence boundary:** Shortening the serial dependency changes which state is available; it is not a free parallelization of identical arithmetic.

### LoopCoder-v2

2026-06 · arXiv · [arxiv.org](https://arxiv.org/abs/2606.18023) · [huggingface.co](https://huggingface.co/Multilingual-Multimodal-NLP/LoopCoder-V2)

Cross-loop position offsets and shared-KV gated local attention trade a same-position dependency for a pipeline. The 7B coding variants were trained from scratch on 18T tokens.

**Evidence boundary:** SWE-bench Verified: 43.0 → 64.4 → 27.6 for R=1,2,3 (Table 2). These are separately trained variants, not a slider on one checkpoint.

### Dory1.0-4B

2026-11-02 · Technical report · [arxiv.org](https://arxiv.org/abs/2611.03998v1) · [huggingface.co](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory1.0-4B-BF16)

An elastic nGPT core can spend more loops per request. Retaining only the last loop’s KV for history decouples persistent cache size from the number of visits.

**Evidence boundary:** The authors report 1.3–2.5× fewer output tokens at four versus one loop on agentic benchmarks. Fewer emitted tokens is not the same as lower end-to-end latency.

### LoopCache

2026-11-18 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.24301v1)

Update speculative drafts as intermediate predictions change, and rotate which loop’s history KV is loaded. This attacks memory traffic during long-context verification.

**Evidence boundary:** Its reported speedups are against WFD and LoopSpec, not against every non-looped decoder. Traffic per step and total KV capacity differ.

### Mixture-of-Loops

2026-11-25 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.34923v1) · [github.com](https://github.com/hustvl/MoLT)

MoLT-R carries residual state; MoLT-KV restarts from embeddings and reads earlier-position KV from the preceding loop. Removing the same-position dependency changes the decode schedule.

**Evidence boundary:** The near-equal latency example is on the ~113M S-size configuration, not a timing measurement for the multi-billion-parameter models.

### Looped CED

2026-11-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.13378v1)

Loops the encoder of an asymmetric Causal Encoder-Decoder under stochastic depth so every round shares the final round’s global KV. On 552B DeepSeek-V4.1-Flash at T=8 (4×GB200), it uses 36.8× less global KV per token and fits 38 128K requests.

**Evidence boundary:** Language-modeling quality ablations run on 90M–340M dense CEDs; the 552B benchmark measures serving memory and throughput rather than 552B looped pretraining quality.

### TALA

2026-11-29 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.39694v2) · [github.com](https://github.com/ddshif/TALA)

Token-Anchored Latent Attention shares one token-derived base latent across all layers and recursions plus compact stage latents; achieves 12× KV compression and 46.7% fewer FLOPs than MLA looped baselines at matched KV on 1.2B/100B-token pretraining.

**Evidence boundary:** Requires pretraining with TALA latent projections; it is an architectural change rather than a drop-in retrofit for existing checkpoints.

### LoopAhead

2026-11-29 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.40037v1) · [github.com](https://github.com/whucs21Mzy/loopahead)

Training-free foresight-guided self-speculative decoding uses early bonus logits in an online draft automaton and advances verified blocks via a wavefront pipeline, achieving 3.75–7.97× average greedy speedups over SGLang across six models.

**Evidence boundary:** Reported speedups measure greedy decoding against SGLang autoregressive looped baselines, not sampled decoding or non-looped speculative engines.

### MixLoop

2026-12-09 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.15467v1)

Model-system co-design for heterogeneous-budget serving: trains depth-specific LoRA adapters per target recurrence depth paired with loop-level scheduling and depth-aware memory management, achieving up to 2.36× throughput with lower latency.

**Evidence boundary:** Speedup targets mixed-depth concurrent workloads and relies on depth-specific LoRA adapters rather than strictly identical weights across budgets.

### LoopExit

2026-12-10 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.17080v1)

Exits prompt prefill midway with shared midpoint KV plus a local window w while keeping all R rounds in decode; delivers 1.92–1.98× 128K TTFT speedups and +2.78/+1.33 average gains on from-scratch 51B KDA / 69B MLA looped MoEs.

**Evidence boundary:** Cuts prefill compute and persistent KV nearly in half, but autoregressive decode tokens still traverse all R serial rounds.

### LoopServe

2026-12-13 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.20507v1)

Adds an intra-token Step Layer with declarative loop specs, bucketed wave dispatch, and zero-copy 2D KV translation; raises active GPU kernel time to 77–90% and serves 2.0× higher request rates than loop-sglang and 2.7× over patched vLLM at matched latency.

**Evidence boundary:** Serving gains target adaptive or heterogeneous-depth concurrency where token-boundary batching suffers 36–76% control and memory bubbles.

### SinkLoop

2026-12-16 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.26528v2) · [github.com](https://github.com/Joey-Zhang04/SinkLoop)

Diagnoses naive shallow-prefill KV reuse as a 21× attention-sink collapse; pins the first four tokens at full depth, applies unmaterialized Triton pre-RoPE scale-shift, and lazily deepens only 10% attended tokens, cutting prefix KV/prefill FLOPs 63–68% and serving 4× more 8K requests.

**Evidence boundary:** Requires per-checkpoint scale-shift calibration and hits a copy-compatibility ceiling around 0.24–0.27 relative key drift.

### 2DSD

2026-12-24 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.35772v2) · [github.com](https://github.com/SqueezeAILab/2DSD)

Exploits both token and recurrent-depth axes via early-loop block drafting, overlapped verification, and last-loop KV sharing, achieving up to 9.0× greedy and 6.7× sampling geomean speedups while preserving exact output distributions.

**Evidence boundary:** Last-loop KV sharing can require lightweight model adaptation to maintain exact quality across checkpoints.

### Good Readers, Poor Writers

2026-12-24 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.41143v1) · [github.com](https://github.com/ElementQi/looped-kv)

Decouples KV reading vs writing on frozen Ouro and ARLoop (showing half-KV policy 1133 wins +4.4 pts reading Ouro’s cache yet loses −8.0 pts building its own), derives 2R−3 exact vLLM prefix classes, and introduces read-only terminal reuse (2.97× faster prefill; 72→24 GiB at 12 passes).

**Evidence boundary:** Prefix-class speedups on 8K prompts halve latency for 8-token replies but drop to 1.04× at 256 output tokens where decoding dominates.

---

<a id="route-f"></a>

## F · Refine non-text states

What does one more pass improve before the system emits a graph, takes an action or advances the simulated world?

**Classification cue:** Identify the object fed back: a dependency graph, latent action or environment state. An ordinary next-token model is not in F just because it accepts images.

**Worked path: Looped World Models.** [Play the diagram](https://hyfine.github.io/loop-transformer-atlas/#lab/F)

1. **Observe + act** — Condition one transition on the previous latent state, observation embedding (if available) and proposed action.
2. **Form condition** — The prelude encodes the conditioning signal for this simulated time step. Keep the time index fixed inside the loop.
3. **Refine latent** — Reapply the dynamics core, combining state retention, input injection and a nonlinear residual. A harder transition may need a deeper update.
4. **Advance time** — Return one predicted latent environment state. An outer rollout can now supply the next action; decoding observations can be deferred.

**Feedback edge:** same action & time → refine again.

A converged latent state can still represent the wrong world. Test multi-step rollout error and downstream decisions, not just whether the inner update became small.

### Graph-to-graph parsing

2020-03 · TACL 2021 · [arxiv.org](https://arxiv.org/abs/2003.13118) · [aclanthology.org](https://aclanthology.org/2021.tacl-1.8/)

Predict arcs conditioned on the previous dependency graph, decode a new graph, and apply the same predictor again. An inspectable tree is the feedback signal.

**Evidence boundary:** An adjacent output-refinement loop; it does not keep all reasoning inside continuous hidden states.

### Recurrent-depth VLA

2026-02 · arXiv · [arxiv.org](https://arxiv.org/abs/2602.07845) · [rd-vla.github.io](https://rd-vla.github.io/)

Iterate a weight-tied action head on a latent action representation. At inference, a convergence criterion can stop refinement before emitting a continuous action.

**Evidence boundary:** Extra iterations refine one action prediction; they are not additional robot control steps.

### Looped World Models

2026-06 · Technical report · [arxiv.org](https://arxiv.org/abs/2606.18208v1) · [faceminda.com](https://faceminda.com/)

Condition a shared dynamics core on the encoded observation, previous state and action. Inner loops refine one transition; only the outer rollout advances simulated time.

**Evidence boundary:** Spectral control of a state-retention component is not a blanket guarantee of accurate long rollouts in a new environment (§3).

### Looped-WAM

2026-11-26 · arXiv · [arxiv.org](https://arxiv.org/abs/2611.36219v1)

Applies a weight-shared looped Transformer to robotic World Action Modeling with adaptive test-time depth; evaluated on LIBERO-Plus, RoboTwin 2.0 and real-world manipulation, recurrent refinement reduces execution steps.

**Evidence boundary:** Adaptive depth trades more per-step inner compute for fewer outer robot steps; results are bounded to simulation and controlled tabletop manipulation.

### LoopViM

2026-12-07 · arXiv · [arxiv.org](https://arxiv.org/abs/2612.11715v2) · [github.com](https://github.com/Inception3D/LoopViM)

Couples dense visual features with a compact persistent working memory updated across recurrent passes; matches full-attention 3D reconstruction (DVLT) with 4.7× less compute and 3–12× speedups at 1,000 views.

**Evidence boundary:** Validated on multi-view 3D reconstruction; memory-slot capacity trades off fine-grained spatial detail against quadratic attention cost.

### ACE Music v1 Flash

2026-12-24 · Release · [arxiv.org](https://arxiv.org/abs/2612.40640v1) · [acemusic.ai](https://acemusic.ai/acemusic-v1-flash/)

First looped Transformer for streaming text-to-song generation: 1.95B parameters reuse 8 middle layers to execute 32 layers per token across elastic 1/2/3 loops, streaming audio in ~7s on consumer GPUs (RTX 3080 Ti / M5 Max).

**Evidence boundary:** Benchmarked on WildSongBench against open song baselines; audio streaming latency also depends on its windowed flow-matching renderer.
