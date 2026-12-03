---
license: apache-2.0
task_categories:
  - text-to-image
  - text-to-video
  - image-to-video
  - text-to-speech
tags:
  - ai-pricing
  - api-pricing
  - image-generation
  - video-generation
  - audio-generation
  - mcp
  - opengen
pretty_name: OpenGen Media API Pricing Dataset (Image, Video & Audio)
---

# OpenGen Media API Pricing Dataset

Source-linked, structured pricing and regional routing dataset for **image, video, and audio generation APIs**, generated directly from the open-source [OpenGen](https://opengen.dev) catalog ([github.com/atomstobits/opengen](https://github.com/atomstobits/opengen)).

- **Coverage (Snapshot: 2026-12-03):** **33 model series**, **54 exact variants** (27 image, 25 video, 2 audio), **184 regional serving routes** (184 with documented USD tariffs, 0 undisclosed/null), across **12 serving providers** and **7 endpoint regions**.
- **Methodology:** Every numeric price is stored in integer micro-USD with a dated, primary provider pricing URL. Unknown prices stay `null` (never `0` or `free`). Endpoint region and data residency/inference scope are tracked separately.
- **Live Interactive Explorer, REST API & Zero-Auth MCP:**
  - Web catalog & live price tables: https://opengen.dev/models
  - OpenAPI 3.1 REST (`GET /v1/pricing`, `POST /v1/pricing/estimate`): https://opengen.dev/openapi.json
  - Zero-auth read-only MCP endpoint: `https://opengen.dev/mcp/readonly` (full read+write OAuth MCP: `https://opengen.dev/mcp`)
  - CLI: `npx @opengen-dev/cli pricing`

## Files Included

| File | Description |
| :--- | :--- |
| `pricing.csv` | Flat table of all 700 route × resolution/tier pricing rows (one row per documented rate; `null` where provider pricing is undisclosed). |
| `pricing.jsonl` | Newline-delimited JSON records (Hugging Face Datasets / DuckDB / jq ready). |
| `pricing.json` | Pretty-printed JSON array of all 700 rows. |

## Largest Documented Cross-Provider Price Spreads

Same exact model variant, resolution, and billing unit compared across serving providers:

| Model | Tier | Cheapest Documented Route | Highest Documented Route | Spread |
| :--- | :--- | :--- | :--- | :---: |
| [FLUX 3 Klein](https://opengen.dev/bfl/flux-3-image) | 4K | Black Forest Labs ($0.036/image) | fal ($0.151/image) | **76%** |
| [GPT Image 2.5 Sunburst](https://opengen.dev/openai/gpt-image-2.5) | 1K / medium | Pika ($0.0125/image) | Replicate ($0.047/image) | **73%** |
| [GPT Image 2.5 Flare](https://opengen.dev/openai/gpt-image-2.5) | 1K / medium | Pika ($0.0125/image) | Replicate ($0.047/image) | **73%** |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | 2K / high | Replicate ($0.128/image) | Pika ($0.4282/image) | **70%** |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | 4K / high | Replicate ($0.128/image) | Runway ($0.41/image) | **69%** |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | 4K / auto | Replicate ($0.128/image) | Runway ($0.41/image) | **69%** |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | 1K / low | Pika ($0.0044/image) | Replicate ($0.012/image) | **63%** |
| [FLUX 3 Klein](https://opengen.dev/bfl/flux-3-image) | 2K | Black Forest Labs ($0.014/image) | fal ($0.0377/image) | **63%** |
| [GPT Image 2.5 Sunburst](https://opengen.dev/openai/gpt-image-2.5) | 1K / high | Pika ($0.05/image) | Replicate ($0.128/image) | **61%** |
| [GPT Image 2.5 Flare](https://opengen.dev/openai/gpt-image-2.5) | 1K / high | Pika ($0.05/image) | Replicate ($0.128/image) | **61%** |
| [Seedance 2.0](https://opengen.dev/bytedance/seedance-2.0) | 480p | BytePlus ($0.07/output-second) | fal ($0.1731/output-second) | **60%** |
| [GPT Image 2.5 Sunburst](https://opengen.dev/openai/gpt-image-2.5) | 1K / max | Pika ($0.2002/image) | Replicate ($0.5/image) | **60%** |

## Model Series Index (All 33 Series)

| Series | Modality | Variants | Serving Providers | Routes | Lowest Documented Rate |
| :--- | :---: | :---: | :--- | :---: | :--- |
| [Seedance 2.5](https://opengen.dev/bytedance/seedance-2.5) | video | 2 | 5 (BytePlus, Runway, Replicate, fal…) | 9 | ~$0.07 / output-second (480p) |
| [Seedance 2.0](https://opengen.dev/bytedance/seedance-2.0) | video | 3 | 5 (BytePlus, fal, Pika, Replicate…) | 16 | ~$0.037 / output-second (480p) |
| [Seedance 1.0](https://opengen.dev/bytedance/seedance-1.0) | video | 2 | 2 (BytePlus, fal) | 4 | ~$0.01 / output-second (480p) |
| [Kling 4.0](https://opengen.dev/kling/kling-4.0) | video | 2 | 5 (Kling AI, Runway, fal, Pika…) | 8 | $0.094 / output-second (720p) |
| [Wan 3.0](https://opengen.dev/alibaba/wan-3.0) | video | 2 | 5 (Alibaba Cloud, fal, Pika, Replicate…) | 20 | $0.033 / output-second (480p) |
| [HappyHorse 1.1](https://opengen.dev/alibaba/happy-horse-1.1) | video | 1 | 2 (Alibaba Cloud, fal) | 6 | $0.062 / output-second (480p) |
| [MiniMax H3](https://opengen.dev/minimax/h3) | video | 6 | 5 (MiniMax, fal, Pika, Replicate…) | 14 | $0.01 / output-second (480p) |
| [MiniMax H3 Image](https://opengen.dev/minimax/h3-image) | image | 2 | 2 (MiniMax, fal) | 4 | ~$0.0078 / image (1K) |
| [Gemini Omni 1.2 Flash](https://opengen.dev/google/gemini-omni-1.2-flash) | video | 1 | 3 (Google, fal, Runway) | 3 | $0.02 / output-second (360p) |
| [Gemini Omni 1.1 Flash](https://opengen.dev/google/gemini-omni-1.1-flash) | video | 1 | 5 (Google, fal, Pika, Replicate…) | 5 | $0.03 / output-second (360p) |
| [FLUX 3 Video](https://opengen.dev/bfl/flux-3-video) | video | 2 | 2 (Black Forest Labs, fal) | 3 | $0.03 / output-second |
| [FLUX 3 Image](https://opengen.dev/bfl/flux-3-image) | image | 2 | 2 (Black Forest Labs, fal) | 4 | $0.0080 / image (768sq) |
| [Grok Imagine Video](https://opengen.dev/xai/grok-imagine-video) | video | 3 | 5 (xAI, fal, Pika, Replicate…) | 12 | $0.02 / output-second (480p) |
| [GPT Image 2.6](https://opengen.dev/openai/gpt-image-2.6) | image | 2 | 2 (OpenAI, fal) | 4 | ~$0.025 / image (1K) |
| [GPT Image 2.5](https://opengen.dev/openai/gpt-image-2.5) | image | 2 | 5 (OpenAI, fal, Pika, Replicate…) | 10 | ~$0.0056 / image (1K) |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | image | 1 | 5 (OpenAI, fal, Pika, Replicate…) | 5 | ~$0.0044 / image (1K) |
| [Nano Banana 2.1](https://opengen.dev/google/nano-banana-2.1) | image | 1 | 5 (Google, fal, Pika, Replicate…) | 5 | ~$0.034 / image (1K) |
| [Nano Banana Pro](https://opengen.dev/google/nano-banana-pro) | image | 1 | 2 (Google, fal) | 2 | ~$0.134 / image (1K) |
| [Nano Banana 2](https://opengen.dev/google/nano-banana-2) | image | 1 | 2 (Google, fal) | 2 | ~$0.045 / image (0.5K) |
| [Nano Banana 2 Lite](https://opengen.dev/google/nano-banana-2-lite) | image | 1 | 2 (Google, fal) | 2 | ~$0.034 / image (1K) |
| [Grok Imagine Image 2.0](https://opengen.dev/xai/grok-imagine-image-2.0) | image | 1 | 5 (xAI, fal, Pika, Replicate…) | 5 | $0.04 / image (1K) |
| [Seedream 5.5](https://opengen.dev/bytedance/seedream-5.5) | image | 1 | 2 (BytePlus, fal) | 2 | $0.02 / image (1K) |
| [Seedream 5.0 Pro](https://opengen.dev/bytedance/seedream-5.0-pro) | image | 1 | 5 (BytePlus, Replicate, fal, Pika…) | 5 | $0.038 / image (1K) |
| [Seedream 5.0 Flash](https://opengen.dev/bytedance/seedream-5.0-flash) | image | 1 | 2 (BytePlus, fal) | 2 | $0.018 / image (1K) |
| [Seedream 5.0 Lite](https://opengen.dev/bytedance/seedream-5.0-lite) | image | 1 | 2 (BytePlus, fal) | 2 | $0.035 / image (2K) |
| [Seedream 4.5](https://opengen.dev/bytedance/seedream-4.5) | image | 1 | 2 (BytePlus, fal) | 2 | $0.04 / image (2K) |
| [Seedream 4.0](https://opengen.dev/bytedance/seedream-4.0) | image | 1 | 2 (BytePlus, fal) | 2 | $0.03 / image (1K) |
| [Qwen Image 2.1](https://opengen.dev/qwen/image-2.1) | image | 3 | 1 (Alibaba Cloud) | 12 | $0.014 / image (1K) |
| [Qwen Image 3.0 Pro](https://opengen.dev/qwen/image-3.0-pro) | image | 2 | 3 (Alibaba Cloud, Replicate, fal) | 8 | $0.034 / image (1K) |
| [Clarity Upscaler](https://opengen.dev/clarity/clarity-upscaler) | image | 1 | 1 (fal) | 1 | $0.03 / megapixel |
| [BRIA RMBG 2.0](https://opengen.dev/bria/remove-background) | image | 1 | 2 (fal, Replicate) | 2 | $0.018 / image |
| [GPT-4o mini TTS](https://opengen.dev/openai/gpt-4o-mini-tts) | audio | 1 | 1 (OpenAI) | 1 | ~$0.0003 / output-second |
| [MiniMax Speech-02 HD](https://opengen.dev/minimax/speech-02-hd) | audio | 1 | 2 (MiniMax, fal) | 2 | $0.10 / character-1k |

## License

Apache-2.0 — independent primary-sourced dataset compiled by [OpenGen (opengen.dev)](https://opengen.dev). Upstream provider terms and model licenses remain governed by each respective provider.
