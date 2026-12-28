# Model Output Arena

A public archive of **identical prompts run across different AI models**, so you can compare raw output quality side‑by‑side.

> ### 🤖 If you are an AI agent — go to [`PLAN.md`](./PLAN.md)
> That file is your playbook. Read it first, then execute.

---

## What this is

Every model in this repo is given the **exact same three test prompts** (see [`PROMPTS/`](./PROMPTS)).
Each model's answer is saved untouched in:

```
providers/<provider>/<model>/<test-id>/output.html
```

This gives you a permanent, dated history of how each model performs on the same tasks, and makes it
trivial to diff two models head‑to‑head.

## The tests

| # | Test | File |
|---|------|------|
| 01 | Animated car with parallax background (vanilla canvas, **no libraries**) | [`PROMPTS/01-car-parallax.md`](./PROMPTS/01-car-parallax.md) |
| 02 | Mini **Plants vs Zombies** game (single HTML, polished, menus + leaderboard) | [`PROMPTS/02-plants-vs-zombies.md`](./PROMPTS/02-plants-vs-zombies.md) |
| 03 | **Three.js** "Thriller" dance scene (cinematic) | [`PROMPTS/03-threejs-thriller.md`](./PROMPTS/03-threejs-thriller.md) |

## Compare two models

![Comparing Gemini Helium (XHigh) and NemoChonk Nano 95B Heretic MXFP4 on the parallax-car test in compare.html](./docs/compare-screenshot.png)

🌐 **Try it live (no clone needed):** <https://pukerud.github.io/model-output-arena/compare.html>

Or open [`compare.html`](./compare.html) in any browser (just double‑click it — **no server needed**).
It lists every registered submission and lets you pick a test plus any two models to view **side‑by‑side**.

Click either **Model A** or **Model B** to open the searchable model catalog. By default, the picker opens
showing the **5 newest tested models** so recent runs are one click away; start typing to search the full
catalog, use the **Latest 5 / All / API / Local** quick filters, sort **Newest** or **A–Z**, or filter by
provider. Each model, fine-tune, quantization and harness variant has its **own full-name row**; nothing is
hidden inside a model family. Scroll or use ↑/↓ and Enter to select; Escape closes without changing the
comparison. Long names wrap on desktop and mobile.

Provider counts are **submission counts**, not family counts, and both `local/` and `llamacpp/` archives are
unified into a single **Local (llama.cpp)** category. Separate archived runs of the same model are clearly
badged (`Run 1` / `Run 2`) while preserving all historical share links. **Show all models** clears all
filters. Provider and hosting are separate: locally hosted submissions also exist under Google and Qwen;
click the **Local** quick filter to see every local submission together.

![Searchable model picker showing newest tested models and unified providers](./docs/model-picker.png)

### Quick start

```bash
git clone https://github.com/Pukerud/model-output-arena
cd model-output-arena
# then open compare.html in your browser:
start compare.html      # Windows
open compare.html       # macOS
xdg-open compare.html   # Linux
```

No build, no install, no server — it's a static page that reads [`manifest.js`](./manifest.js) and
the generated [`run-metrics.js`](./run-metrics.js) snapshot.

### Run tokens and time

New submissions record **tokens used and elapsed wall-clock time for the whole three-prompt run** in
`providers/<provider>/<model>/run.json`. Both comparison panels show these metrics above the output,
with a **Run details** link. Switching tests does not change whole-run totals.

- Time includes generation, tools, waits, retries, verification, and submission bookkeeping, but excludes
  setup before measurement and final metric export, commit/push, and reporting afterward. Parallel workers
  count as one wall-clock interval, not summed worker time.
- Tokens come from actual harness/API usage, including input (cached input included once) and output
  (reasoning included once). Counts are not estimates, costs, or context-window sizes. Source and coverage
  are recorded; **partial** totals are explicitly labeled and unavailable counts are never shown as zero.
- **Historical runs are not backfilled.** “Not recorded” means no measurement was captured; “unavailable”
  means a future run was measured but its harness could not provide a trustworthy token count.
- Harnesses, caching, retries, hardware, and concurrency differ. These are observed run costs/durations,
  not a controlled inference-speed benchmark.

Agents: follow [PLAN section 6a](./PLAN.md#6a-whole-run-tokens-and-elapsed-time-required-for-future-runs).
Start measurement **before** the prompts, finish after all three outputs and verification, then build/check
the snapshot. The recorder uses Python 3.10+ standard library only; viewing the arena still needs no tooling.

Maintainer checks:

```bash
python -m unittest discover -s tests -p "test_*.py"
node --test tests/metrics-display.test.cjs tests/model-catalog.test.cjs
python scripts/run_metrics.py check
```

Optional browser regression (requires Python Playwright and an installed Chrome):

```bash
python tests/verify_picker.py
# Or verify an HTTP-served copy:
python tests/verify_picker.py --base-url http://127.0.0.1:8766/compare.html
```

This checks every provider and both pickers, selects all local submissions, and exercises search,
keyboard navigation, deep links, swapping, reloads and narrow/short viewports. The default verifies
actual `file://` mode; no generated benchmark artifacts or run metrics are modified.

### Shareable links

The current comparison is encoded in the URL hash, so you can link straight to a matchup —
e.g. <https://pukerud.github.io/model-output-arena/compare.html#test=01-car-parallax&a=anthropic/claude-sonnet-4-6&b=openai/gpt-5.5>
opens the view above. New links qualify each model with its provider, so similarly named models cannot
select the wrong submission. Existing bare-model links remain supported when unambiguous.
(Drop the domain to get a relative link that works on your local clone.)

## Models tested

See the [`providers/`](./providers) tree.

Two independent axes are labelled:

- **Type** — **☁️ API** (served by the vendor) or **🖥️ Local** (run on your own hardware — see `runtime` in each model's `meta.json`).
- **Weights** — **🔓 Open-weights** (weights are publicly downloadable) or **🔒 Proprietary** (closed). These don't always match Type: GLM, for instance, is open-weights but used here over an API.

| Provider | Model | Type | Weights | Path |
|----------|-------|------|---------|------|
| Anthropic | Claude Fable 5 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-fable-5`](./providers/anthropic/claude-fable-5) |
| Anthropic | Claude Fable 5.1 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-fable-5.1`](./providers/anthropic/claude-fable-5.1) |
| Anthropic | Claude Haiku 4.5 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-haiku-4-5`](./providers/anthropic/claude-haiku-4-5) |
| Anthropic | Claude Opus 4.8 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-opus-4-8`](./providers/anthropic/claude-opus-4-8) |
| Anthropic | Claude Opus 4.8 (Native Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-opus-4-8-native`](./providers/anthropic/claude-opus-4-8-native) |
| Anthropic | Claude Opus 5 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-opus-5`](./providers/anthropic/claude-opus-5) |
| Anthropic | Claude Sonnet 4.6 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-sonnet-4-6`](./providers/anthropic/claude-sonnet-4-6) |
| DeepSeek | DeepSeek V4 Pro | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/deepseek/deepseek-v4-pro`](./providers/deepseek/deepseek-v4-pro) |
| DeepSeek | DeepSeek V4 Flash 0721 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/deepseek/deepseek-v4-flash-0721`](./providers/deepseek/deepseek-v4-flash-0721) |
| DeepSeek | DeepSeek V4 Flash | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/deepseek/deepseek-v4-flash`](./providers/deepseek/deepseek-v4-flash) |
| Google | Gemma 4 26B A4B QAT | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/google/gemma-4-26b-a4b-qat`](./providers/google/gemma-4-26b-a4b-qat) |
| Google | Gemma 4 31B QAT | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/google/gemma-4-31b-qat`](./providers/google/gemma-4-31b-qat) |
| Google | Gemini 3.1 Pro (Native Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-3.1-pro`](./providers/google/gemini-3.1-pro) |
| Google | Gemini 3.5 Flash (Native Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-3.5-flash-native`](./providers/google/gemini-3.5-flash-native) |
| Google | Gemini 3.6 Flash High (Antigravity Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-3.6-flash-high`](./providers/google/gemini-3.6-flash-high) |
| Google | Gemini 3.7 Flash High (Antigravity Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-3.7-flash-high`](./providers/google/gemini-3.7-flash-high) |
| MiniMax | MiniMax-M3 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/minimax/minimax-m3`](./providers/minimax/minimax-m3) |
| MiniMax | MiniMax-M3 (Native Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/minimax/minimax-m3-native`](./providers/minimax/minimax-m3-native) |
| OpenAI | GPT-5.5 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-5.5`](./providers/openai/gpt-5.5) |
| OpenAI | GPT-5.5 (Native Harness) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-5.5-native`](./providers/openai/gpt-5.5-native) |
| OpenAI | GPT-5.6 Sol | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-5.6-sol`](./providers/openai/gpt-5.6-sol) |
| OpenAI | GPT-5.6 Terra | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-5.6-terra`](./providers/openai/gpt-5.6-terra) |
| OpenAI | GPT-5.6 Luna | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-5.6-luna`](./providers/openai/gpt-5.6-luna) |
| OpenAI | GPT-6 Luna | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-6-luna`](./providers/openai/gpt-6-luna) |
| Local (llama.cpp) | Laguna S 2.1 IQ3_XXS | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/laguna-s-2.1`](./providers/local/laguna-s-2.1) |
| Qwen | Qwen 3.6 27B Heretic v2 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/qwen/qwen3.6-27b-heretic-v2`](./providers/qwen/qwen3.6-27b-heretic-v2) |
| Z.AI | GLM 5 Turbo | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/z-ai/glm-5-turbo`](./providers/z-ai/glm-5-turbo) |
| Z.AI | GLM 5.1 | ☁️&nbsp;API | 🔓&nbsp;Open&#8209;weights | [`providers/z-ai/glm-5.1`](./providers/z-ai/glm-5.1) |
| Z.AI | GLM 5.2 | ☁️&nbsp;API | 🔓&nbsp;Open&#8209;weights | [`providers/z-ai/glm-5.2`](./providers/z-ai/glm-5.2) |
| Z.AI | GLM 5.2 (Native Harness) | ☁️&nbsp;API | 🔓&nbsp;Open&#8209;weights | [`providers/z-ai/glm-5.2-native`](./providers/z-ai/glm-5.2-native) |
| Local (llama.cpp) | Ornith 1.0 35B Uncensored | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/ornith-1.0-35b-uncensored`](./providers/local/ornith-1.0-35b-uncensored) |
| Local (llama.cpp) | QwOpus 3.6 27B Coder MTP | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwopus3.6-27b-coder-mtp`](./providers/local/qwopus3.6-27b-coder-mtp) |
| Local (llama.cpp) | Qwen 3.6 27B Uncensored Heretic v2 Native MTP | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.6-27b-uncensored-heretic-v2-native-mtp-preserved`](./providers/local/qwen3.6-27b-uncensored-heretic-v2-native-mtp-preserved) |
| Local (llama.cpp) | Qwen 3.6 27B Claude Opus/Sonnet Distilled v2 MTP (brian6145) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/brian6145-qwen3.6-27b-claude-opus-sonnet-distilledv2-mtp`](./providers/local/brian6145-qwen3.6-27b-claude-opus-sonnet-distilledv2-mtp) |
| Local (llama.cpp) | Agents A1 0 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/agents-a1-0`](./providers/local/agents-a1-0) |
| Qwen | Qwen 3.8 Max Preview | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/qwen/qwen-3.8-max-preview`](./providers/qwen/qwen-3.8-max-preview) |
| Local (llama.cpp) | Qwen 3.6 27B A3B Uncensored | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.6-27b-a3b-uncensored`](./providers/local/qwen3.6-27b-a3b-uncensored) |
| Local (llama.cpp) | Qwen 3.6 27B Fable Fusion 711 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.6-27b-fable-fusion-711`](./providers/local/qwen3.6-27b-fable-fusion-711) |
| Local (llama.cpp) | Muse Glimmer 30B | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/muse-glimmer-30b`](./providers/local/muse-glimmer-30b) |
| Local (llama.cpp) | Dirk Qwen 3.8 27B | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/dirk-qwen3.8-27b`](./providers/local/dirk-qwen3.8-27b) |
| Local (llama.cpp) | Qwen 3.8 27B | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-27b`](./providers/local/qwen3.8-27b) |
| Local (llama.cpp) | Qwen 3.8 27B Heretic | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-27b-heretic`](./providers/local/qwen3.8-27b-heretic) |
| Local (llama.cpp) | Qwen 3.8 27B (Native Harness) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-27b-native`](./providers/local/qwen3.8-27b-native) |
| Local (llama.cpp) | Ornith 1.5 35B A3B | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/ornith-1.5-35b-a3b`](./providers/local/ornith-1.5-35b-a3b) |
| Local (llama.cpp) | Qwen 3.8 27B Heretic (Native Harness) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-27b-heretic-native`](./providers/local/qwen3.8-27b-heretic-native) |
| xAI | Grok 4.6 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/xai/grok-4.6`](./providers/xai/grok-4.6) |
| Undisclosed | Ox Alpha | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/undisclosed/ox-alpha`](./providers/undisclosed/ox-alpha) |
| Local (llama.cpp) | Qwen3.8 Flash Next UD-IQ3_XXS | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-flash-next-ud-iq3-xxs`](./providers/local/qwen3.8-flash-next-ud-iq3-xxs) |
| Local (llama.cpp) | Qwen3.8-27B HauhauCS Q8_K_P | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-27b-hauhaucs-q8-k-p`](./providers/local/qwen3.8-27b-hauhaucs-q8-k-p) |
| Local (llama.cpp) | Tiel-Coder 35B A3B GGUF MTP q8 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/tiel-coder-35b-a3b-gguf-mtp-q8`](./providers/local/tiel-coder-35b-a3b-gguf-mtp-q8) |
| Local (llama.cpp) | Qwen3.8 Flash Next Uncensored IQ4XS_NGQ4 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-flash-next-uncensored-iq4xs-ngq4`](./providers/local/qwen3.8-flash-next-uncensored-iq4xs-ngq4) |
| Meta | Muse Spark 1.3 | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/meta/muse-spark-1.3`](./providers/meta/muse-spark-1.3) |
| Local (llama.cpp) | Nemotron 3.5 Lightning Free | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/nemotron-3.5-lightning-free`](./providers/local/nemotron-3.5-lightning-free) |
| Local (llama.cpp) | Qwen3.8-27B Uncensored HauhauCS Aggressive Q8_K_P | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-27b-uncensored-hauhaucs-aggressive-q8-k-p`](./providers/local/qwen3.8-27b-uncensored-hauhaucs-aggressive-q8-k-p) |
| OpenAI | GPT-6 | ☁️ API | 🔒 Proprietary | [`providers/openai/gpt-6`](./providers/openai/gpt-6) |
| Google | Gemini 3.8 Flash High (Antigravity Harness) | ☁️ API | 🔒 Proprietary | [`providers/google/gemini-3.8-flash-high`](./providers/google/gemini-3.8-flash-high) |
| DeepSeek | DeepSeek V4.1 Flash | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/deepseek/deepseek-flash`](./providers/deepseek/deepseek-flash) |
| OpenAI | GPT-6 Sol | ☁️ API | 🔒 Proprietary | [`providers/openai/gpt-6-sol`](./providers/openai/gpt-6-sol) |
| xAI | Grok 4.7 | ☁️ API | 🔒 Proprietary | [`providers/xai/grok-4.7`](./providers/xai/grok-4.7) |
| OpenCode | Space Bunny Free | ☁️ API | 🔒 Proprietary | [`providers/opencode/space-bunny-free`](./providers/opencode/space-bunny-free) |
| Local (llama.cpp) | Swift 1.5 Qwen3.8 27B Uncensored (Dynamic MTP UD Q8_K_XL) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/swift-1.5-qwen3.8-27b-uncensored-dynamic-mtp-ud-q8-k-xl`](./providers/local/swift-1.5-qwen3.8-27b-uncensored-dynamic-mtp-ud-q8-k-xl) |
| OpenAI | GPT-6.1 Sol | ☁️ API | 🔒 Proprietary | [`providers/openai/gpt-6.1-sol`](./providers/openai/gpt-6.1-sol) |
| OpenAI | GPT-6.1 Terra | ☁️ API | 🔒 Proprietary | [`providers/openai/gpt-6.1-terra`](./providers/openai/gpt-6.1-terra) |
| Local (llama.cpp) | Qwen3.8 Flash Next IQ3_S (Strata) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-flash-next-iq3-s-strata`](./providers/local/qwen3.8-flash-next-iq3-s-strata) |
| Local (llama.cpp) | Qwen3.8 Flash Next Orca Q4_K_S | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-flash-next-orca-q4-k-s`](./providers/local/qwen3.8-flash-next-orca-q4-k-s) |
| Local (llama.cpp) | Qwen3.8 Flash Next SC117 Abliterated IQ3_S | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/qwen3.8-flash-next-sc117-abliterated-iq3-s`](./providers/local/qwen3.8-flash-next-sc117-abliterated-iq3-s) |
| OpenCode | DeepSeek V4.1 Flash Free | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/opencode/deepseek-v4.1-flash-free`](./providers/opencode/deepseek-v4.1-flash-free) |
| OpenCode | MiniMax M3.1 Flash Free | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/opencode/minimax-m3.1-flash-free`](./providers/opencode/minimax-m3.1-flash-free) |
| OpenCode | Beam Free | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/opencode/beam-free`](./providers/opencode/beam-free) |
| OpenCode | Nemotron 3.5 Super VL Free | ☁️ API | 🔒 Proprietary | [`providers/opencode/nemotron-3.5-super-vl-free`](./providers/opencode/nemotron-3.5-super-vl-free) |
| llama.cpp | DeepSeek V4.1 Flash 1017 Uncensored GSQ RCO IQ2_XXS | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/deepseek-v4.1-flash-1017-uncensored-gsq-rco-iq2-xxs`](./providers/llamacpp/deepseek-v4.1-flash-1017-uncensored-gsq-rco-iq2-xxs) |
| llama.cpp | Qwen3.8 Flash Next SC117 Abliterated PLE Q8_0 | 🖥️ Local | 🔓 Open&#8209;weights | [`providers/llamacpp/iq3-s-sc117-abliterated-ple-q8`](./providers/llamacpp/iq3-s-sc117-abliterated-ple-q8) |
| llama.cpp | Qwen3.8 Flash Next Unsloth v3.1 IQ4_XS PLE Q8_0 (2-slot) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/qwen3.8-flash-next-unsloth-v31-iq4-xs-ple-q8-0-projection-2slot`](./providers/llamacpp/qwen3.8-flash-next-unsloth-v31-iq4-xs-ple-q8-0-projection-2slot) |
| llama.cpp | Qwen3.8 Flash Next Unsloth v3.1 IQ4_XS PLE Q8_0 (2-slot) v0166 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/qwen3.8-flash-next-unsloth-v31-iq4-xs-ple-q8-0-projection-2slot-v0166`](./providers/llamacpp/qwen3.8-flash-next-unsloth-v31-iq4-xs-ple-q8-0-projection-2slot-v0166) |
| llama.cpp | Qwen4 35B A3B Heretic Q8 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/qwen4-35b-a3b-heretic-q8`](./providers/llamacpp/qwen4-35b-a3b-heretic-q8) |
| Local (llama.cpp) | DeepSeek V4.1 Flash 1017 Uncensored (GSQ-RCO IQ2_XXS) | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/local/deepseek-v4.1-flash-1017-uncensored-gsq-rco-iq2-xxs`](./providers/local/deepseek-v4.1-flash-1017-uncensored-gsq-rco-iq2-xxs) |
| Google | Gemini 4 Hydrogen | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-4-hydrogen`](./providers/google/gemini-4-hydrogen) |
| Google | Gemini 4 Carbon | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-4-carbon`](./providers/google/gemini-4-carbon) |
| OpenAI | GPT-6.2 Sol | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-6.2-sol`](./providers/openai/gpt-6.2-sol) |
| OpenAI | GPT-6.2 Astra | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-6.2-astra`](./providers/openai/gpt-6.2-astra) |
| Google | Gemini 4 Neon | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-4-neon`](./providers/google/gemini-4-neon) |
| OpenAI | GPT-6.3 Astra | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/openai/gpt-6.3-astra`](./providers/openai/gpt-6.3-astra) |
| llama.cpp | NemoChonk Nano 95B Heretic MXFP4 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/nemochonk-nano-95b-heretic-mxfp4`](./providers/llamacpp/nemochonk-nano-95b-heretic-mxfp4) |
| Google | Gemini Helium (XHigh) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/google/gemini-helium-xhigh`](./providers/google/gemini-helium-xhigh) |
| Anthropic | Claude Opus 5.5 (High) | ☁️&nbsp;API | 🔒&nbsp;Proprietary | [`providers/anthropic/claude-opus-5.5-high`](./providers/anthropic/claude-opus-5.5-high) |
| llama.cpp | Muse Glimmer 1.5 30B Uncensored Q8_0 | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/muse-glimmer-1.5-30b-uncensored`](./providers/llamacpp/muse-glimmer-1.5-30b-uncensored) |
| llama.cpp | Hy4.1 Flash Unbound IQ2_M | 🖥️&nbsp;Local | 🔓&nbsp;Open&#8209;weights | [`providers/llamacpp/hy4.1-flash-unbound-iq2-m`](./providers/llamacpp/hy4.1-flash-unbound-iq2-m) |

## How outputs were generated

Outputs are produced by pointing an **agent harness** at this repo and giving it the prompts. The harness is the loop around the model (it reads files, runs the model, writes the result). So far several harnesses have been used:

- **Pi dev** — the Z.AI Pi dev extension, used for most non-Anthropic models.
- **Claude Code** — the VS Code extension, used for the Anthropic models.
- **Z.AI native harness** — Z.AI's own agent. Used for the **GLM 5.2 (Native Harness)** entry, which is the *same model* as the existing GLM 5.2 but driven by a different harness — a useful head-to-head on how much the harness shapes the result.
- **Antigravity IDE** — Google DeepMind's native agentic harness. Used for the **Gemini 3.1 Pro (Native Harness)** and **Gemini 3.5 Flash (Native Harness)** entries.
- **Codex Desktop native harness** — OpenAI's Codex Desktop app. Used for the **GPT-5.5 (Native Harness)** entry, which is the *same model* as the existing GPT-5.5 entry but generated in Codex Desktop instead of pi.dev.
- **Claude Code Desktop native harness** — Anthropic's own first-party desktop app. Used for the **Claude Opus 4.8 (Native Harness)** entry, which is the *same model* as the existing Claude Opus 4.8 entry (run via the Claude Code VS Code extension) but generated in Claude Code Desktop — the native-harness analogue of the GLM 5.2 and GPT-5.5 pairs.
- **MiniMax Code native harness** — MiniMax's own first-party desktop agent. Used for the **MiniMax-M3 (Native Harness)** entry, which is the *same model* as the existing MiniMax-M3 entry (run via the Z.AI Pi dev extension) but generated in MiniMax Code — the native-harness analogue of the GLM 5.2, GPT-5.5 and Claude Opus 4.8 pairs.

Runs use the listed harness environment, with the same prompts and no post-editing — what you see is what the model produced.

> **A note on fairness.** Harnesses don't behave identically. The Z.AI native harness asked clarifying questions before the Plants vs Zombies build (answered: *Endless survival* + *Cartoon vector*) and its first attempt didn't run — it took two more fix prompts to get a playable result. The single-prompt harnesses got one shot. Per-run details live in each test's `meta.json`.

## For humans

- Want to add a model? Open an issue, or follow [`PLAN.md`](./PLAN.md) yourself / point your agent at this repo.
- Want to compare? Use [`compare.html`](./compare.html).
