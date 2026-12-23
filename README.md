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

Prices of **image, video and audio generation APIs**, by exact model, supplier, region and resolution, each with a link to its source. The data comes from the live [OpenGen](https://opengen.dev) price list.

OpenGen is open source ([Apache-2.0](https://github.com/atomstobits/opengen)) and pay as you go, with no subscription.

<!-- coverage:start -->
- **Coverage (snapshot: 2026-12-23):** 50 model series, 75 exact variants with a route (28 image, 30 video, 17 audio), 317 serving routes (317 with a listed USD price, 0 without), 15 suppliers and 7 named endpoint regions, in 1056 rows. 15 rows are operations without a listed price.
<!-- coverage:end -->
- **Method:** Every price is an integer in micro-USD (1,000,000 = $1), with the supplier page it came from and the date it was last checked. An unknown price is `null`, never `0`. Endpoint region and processing scope are separate columns, and `undisclosed` means the supplier does not say.
- **Live data, free and without an account:**
  - Models and price tables: https://opengen.dev/models and https://opengen.dev/pricing
  - REST: [`GET /v1/pricing`](https://opengen.dev/v1/pricing) and `POST /v1/pricing/estimate`, described in https://opengen.dev/openapi.json
  - Read-only MCP server: `https://opengen.dev/mcp/readonly` (the full server, with sign-in, is `https://opengen.dev/mcp`)
  - CLI: `npx @opengen-dev/cli pricing`

## Files

The three data files hold the same rows in the same order.

| File | Format |
| :--- | :--- |
| `pricing.csv` | CSV with a header row. An empty cell is `null` or an empty string. |
| `pricing.jsonl` | One JSON object per line, for Hugging Face Datasets, DuckDB or jq. |
| `pricing.json` | One indented JSON array. |
| `build.mjs` | The script that writes the three files and the numbers in this README. |

## Columns

| Column | Meaning |
| :--- | :--- |
| `series_id`, `series_name` | The model family, which has one page on OpenGen. |
| `model_id`, `model_name`, `modality` | The exact model variant, and `image`, `video` or `audio`. |
| `route_id` | One model on one supplier endpoint. Account tiers and US-only endpoints are routes of their own. |
| `provider_id`, `provider_name` | The supplier that serves the route. |
| `official` | `true` if the supplier is also the maker of the model. |
| `endpoint_region`, `processing_scope` | Where the endpoint is, and where the supplier says it processes requests. |
| `status` | `live-verified` if OpenGen has run a request on the route, `documented` if it has only read the supplier's documentation. |
| `operations` | Everything the route can do, separated by `\|`. |
| `resolution`, `quality` | The output settings the price is for. Empty if the price does not depend on them or the supplier does not list them. |
| `unit` | `image`, `megapixel`, `output-second` or `character-1k` (1,000 characters). Prices per minute are divided by 60. |
| `price_usd_micros`, `price_usd` | The price of one unit, in micro-USD and in USD. |
| `approximate` | `true` if the price is an estimate or an equivalent, mostly because the supplier bills by token. Prompt and input tokens can add to it. |
| `checked_at`, `source_url` | When the price was last checked, and the supplier page. |
| `opengen_url` | The page of the series on OpenGen. |
| `rate_operations` | The operations this price is for, separated by `\|`. Added on 2026-12-23. |
| `note` | What the price leaves out or depends on, such as input charges, a minimum or the token rate. If the price has no note of its own, this is OpenGen's summary of the supplier's price list. Added on 2026-12-23. |

A row with a `null` price is an operation that the route supports but that has no listed price in one of these units. Its `note` gives that summary.

`rate_operations` is new because one route can charge different prices for different operations. The file of 2026-12-03 did not say which was which, and it repeated a row when two operations had the same price. Those now share one row. All older columns keep their names, order and meaning.

## Largest price gaps between suppliers

The 12 models with the largest gap between two suppliers' listed prices for the same request: same exact model, operation, resolution, quality and unit. Each model appears once, at the settings where its gap is widest.

<!-- spread:start -->
| Model | Same request | Lowest listed price | Highest listed price | Spread |
| :--- | :--- | :--- | :--- | :---: |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | text-to-image / 4K / high | Replicate ($0.128/image) | Runway ($0.41/image) | **69%** |
| [Seedream 5.5](https://opengen.dev/bytedance/seedream-5.5) | text-to-image / 2K | Atlas Cloud ($0.0245/image) | fal ($0.0525/image) | **53%** |
| [MiniMax H3 Highspeed](https://opengen.dev/minimax/h3) | text-to-video / 768p | Replicate ($0.03/output-second) | MiniMax ($0.06/output-second) | **50%** |
| [MiniMax H3 Lite](https://opengen.dev/minimax/h3) | text-to-video / 480p | Replicate ($0.0125/output-second) | MiniMax ($0.025/output-second) | **50%** |
| [FLUX 3 Image](https://opengen.dev/bfl/flux-3-image) | text-to-image / 768sq | Atlas Cloud ($0.02255/image) | Black Forest Labs, fal ($0.041/image) | **45%** |
| [MiniMax H3](https://opengen.dev/minimax/h3) | text-to-video / 768p | fal ($0.06/output-second) | Runway ($0.10/output-second) | **40%** |
| [Gemini Omni 1.1 Flash](https://opengen.dev/google/gemini-omni-1.1-flash) | text-to-video / 360p | fal ($0.03/output-second) | Replicate ($0.05/output-second) | **40%** |
| [Wan 3.0](https://opengen.dev/alibaba/wan-3.0) | text-to-video / 480p | Pika ($0.0325/output-second) | Alibaba Cloud ap-southeast-1, fal, Replicate, Runway ($0.05/output-second) | **35%** |
| [Seedream 5.0 Flash](https://opengen.dev/bytedance/seedream-5.0-flash) | text-to-image / 1K | BytePlus ap-southeast-1 ($0.018/image) | fal ($0.027/image) | **33%** |
| [Seedream 5.0 Pro](https://opengen.dev/bytedance/seedream-5.0-pro) | text-to-image / 1K | Atlas Cloud ($0.036/image) | Runway ($0.05/image) | **28%** |
| [Wan 3.0 Prime](https://opengen.dev/alibaba/wan-3.0) | text-to-video / 480p | Pika ($0.051/output-second) | Alibaba Cloud ap-southeast-1, fal, Replicate, Runway ($0.068/output-second) | **25%** |
| [FLUX 3 Video](https://opengen.dev/bfl/flux-3-video) | text-to-video / 1080p | Black Forest Labs ($0.24/output-second) | Atlas Cloud ($0.319/output-second) | **25%** |
<!-- spread:end -->

The table compares requests with text input only. It leaves out token-based and other approximate prices, special account tiers, mainland-China tariffs, prices with a minimum charge or rounding, and speech, because suppliers do not count characters the same way. Optional extras such as prompt expansion or web search are not included. An endpoint region is named where the supplier discloses it.

## All model series

`~` marks an approximate price. The lowest price can be for a single operation or an account tier, which is then named.

<!-- series:start -->
| Series | Modality | Variants | Suppliers | Routes | Lowest listed price |
| :--- | :---: | :---: | :--- | :---: | :--- |
| [Seedance 2.6](https://opengen.dev/bytedance/seedance-2.6) | video | 1 | 4 (BytePlus, Runway, fal, Pika) | 4 | ~$0.24408 / output-second (720p), Pika |
| [Seedance 2.5](https://opengen.dev/bytedance/seedance-2.5) | video | 2 | 6 (BytePlus, Runway, Replicate, fal…) | 12 | ~$0.07 / output-second (480p), BytePlus |
| [Seedance 2.0](https://opengen.dev/bytedance/seedance-2.0) | video | 3 | 6 (BytePlus, fal, Pika, Replicate…) | 20 | ~$0.0352 / output-second (480p), Pika |
| [Seedance 1.0](https://opengen.dev/bytedance/seedance-1.0) | video | 2 | 3 (BytePlus, fal, Atlas Cloud) | 6 | $0.009 / output-second (480p), Atlas Cloud |
| [Kling 4.5](https://opengen.dev/kling/kling-4.5) | video | 1 | 5 (Kling AI, Runway, fal, Pika…) | 5 | $0.049 / output-second (480p), Replicate |
| [Kling 4.0](https://opengen.dev/kling/kling-4.0) | video | 2 | 6 (Kling AI, Runway, fal, Pika…) | 10 | $0.06594 / output-second (720p, reference-to-video, video-edit), Atlas Cloud |
| [HappyHorse 1.1](https://opengen.dev/alibaba/happy-horse-1.1) | video | 1 | 3 (Alibaba Cloud, fal, Atlas Cloud) | 7 | $0.061885 / output-second (480p), Alibaba Cloud |
| [Muse Video 2](https://opengen.dev/meta/muse-video-2) | video | 1 | 3 (Meta, fal, Pika) | 3 | $0.08 / output-second (720p), Meta |
| [HappyWan](https://opengen.dev/alibaba/happy-wan) | video | 2 | 4 (Alibaba Cloud, fal, Pika, Atlas Cloud) | 9 | $0.041256 / output-second (480p), Alibaba Cloud |
| [Wan 3.0](https://opengen.dev/alibaba/wan-3.0) | video | 2 | 6 (Alibaba Cloud, fal, Pika, Replicate…) | 22 | $0.0325 / output-second (480p), Pika |
| [MiniMax H3](https://opengen.dev/minimax/h3) | video | 6 | 6 (MiniMax, fal, Pika, Replicate…) | 17 | $0.01 / output-second (480p, text-to-video, image-to-video), Pika |
| [Gemini Omni 1.2 Flash](https://opengen.dev/google/gemini-omni-1.2-flash) | video | 1 | 4 (Google, fal, Runway, Atlas Cloud) | 4 | $0.02 / output-second (360p), Runway |
| [Gemini Omni 1.1 Flash](https://opengen.dev/google/gemini-omni-1.1-flash) | video | 1 | 6 (Google, fal, Pika, Replicate…) | 6 | ~$0.0232 / output-second (360p), Google |
| [FLUX 3 Video](https://opengen.dev/bfl/flux-3-video) | video | 2 | 3 (Black Forest Labs, fal, Atlas Cloud) | 4 | $0.03 / output-second (video-edit), Black Forest Labs |
| [Grok Imagine Video](https://opengen.dev/xai/grok-imagine-video) | video | 3 | 6 (xAI, fal, Pika, Replicate…) | 17 | $0.007 / output-second (480p), Atlas Cloud developer tier |
| [GPT Image 2.6](https://opengen.dev/openai/gpt-image-2.6) | image | 2 | 3 (OpenAI, fal, Atlas Cloud) | 6 | ~$0.0161 / image (1K, low), Atlas Cloud |
| [GPT Image 2.5](https://opengen.dev/openai/gpt-image-2.5) | image | 2 | 6 (OpenAI, fal, Pika, Replicate…) | 14 | ~$0.0038 / image (1K, low), Atlas Cloud |
| [GPT Image 2](https://opengen.dev/openai/gpt-image-2) | image | 1 | 6 (OpenAI, fal, Pika, Replicate…) | 7 | ~$0.0029 / image (1K, low), Atlas Cloud developer tier |
| [Kling Image 4](https://opengen.dev/kling/kling-image-4) | image | 1 | 3 (Kling AI, fal, Atlas Cloud) | 3 | $0.0567 / image (2K, text-to-image), Atlas Cloud |
| [Nano Banana 3](https://opengen.dev/google/nano-banana-3) | image | 1 | 5 (Google, fal, Pika, Replicate…) | 5 | ~$0.0336 / image (1K, text-to-image, image-edit), Google |
| [Nano Banana 2.1](https://opengen.dev/google/nano-banana-2.1) | image | 1 | 6 (Google, fal, Pika, Replicate…) | 7 | $0.0175 / image (1K, text-to-image), Atlas Cloud developer tier |
| [Nano Banana Pro](https://opengen.dev/google/nano-banana-pro) | image | 1 | 3 (Google, fal, Atlas Cloud) | 5 | $0.049 / image (1K), Atlas Cloud developer tier |
| [Nano Banana 2](https://opengen.dev/google/nano-banana-2) | image | 1 | 3 (Google, fal, Atlas Cloud) | 4 | $0.028 / image (1K), Atlas Cloud developer tier |
| [Nano Banana 2 Lite](https://opengen.dev/google/nano-banana-2-lite) | image | 1 | 3 (Google, fal, Atlas Cloud) | 4 | $0.014 / image (1K), Atlas Cloud developer tier |
| [MiniMax H3 Image](https://opengen.dev/minimax/h3-image) | image | 2 | 3 (MiniMax, fal, Atlas Cloud) | 7 | $0.02 / image (1K, text-to-image), Atlas Cloud developer tier |
| [FLUX 3 Image](https://opengen.dev/bfl/flux-3-image) | image | 2 | 3 (Black Forest Labs, fal, Atlas Cloud) | 5 | $0.008 / image (768sq), Black Forest Labs |
| [Grok Imagine Image 2.0](https://opengen.dev/xai/grok-imagine-image-2.0) | image | 1 | 6 (xAI, fal, Pika, Replicate…) | 7 | $0.014 / image (1K, text-to-image), Atlas Cloud developer tier |
| [Seedream 5.5](https://opengen.dev/bytedance/seedream-5.5) | image | 1 | 3 (BytePlus, fal, Atlas Cloud) | 3 | $0.02 / image (1K), BytePlus |
| [Seedream 5.0 Pro](https://opengen.dev/bytedance/seedream-5.0-pro) | image | 1 | 6 (BytePlus, Replicate, fal, Pika…) | 6 | $0.036 / image (1K), Atlas Cloud |
| [Seedream 5.0 Flash](https://opengen.dev/bytedance/seedream-5.0-flash) | image | 1 | 3 (BytePlus, fal, Atlas Cloud) | 3 | $0.018 / image (1K), BytePlus |
| [Seedream 5.0 Lite](https://opengen.dev/bytedance/seedream-5.0-lite) | image | 1 | 3 (BytePlus, fal, Atlas Cloud) | 3 | $0.0315 / image (2K), Atlas Cloud |
| [Seedream 4.5](https://opengen.dev/bytedance/seedream-4.5) | image | 1 | 3 (BytePlus, fal, Atlas Cloud) | 3 | $0.036 / image (2K), Atlas Cloud |
| [Seedream 4.0](https://opengen.dev/bytedance/seedream-4.0) | image | 1 | 3 (BytePlus, fal, Atlas Cloud) | 3 | $0.027 / image (1K), Atlas Cloud |
| [Qwen Image 2.1](https://opengen.dev/qwen/image-2.1) | image | 2 | 1 (Alibaba Cloud) | 12 | $0.014133 / image (1K), Alibaba Cloud |
| [Qwen Image 3.0 Pro](https://opengen.dev/qwen/image-3.0-pro) | image | 2 | 4 (Alibaba Cloud, Replicate, Atlas Cloud, fal) | 9 | $0.03438 / image (1K), Alibaba Cloud |
| [Clarity Upscaler](https://opengen.dev/clarity/clarity-upscaler) | image | 1 | 1 (fal) | 1 | $0.03 / megapixel, fal |
| [BRIA RMBG 2.0](https://opengen.dev/bria/remove-background) | image | 1 | 3 (fal, Replicate, Atlas Cloud) | 3 | $0.018 / image, fal |
| [GPT-4o mini TTS](https://opengen.dev/openai/gpt-4o-mini-tts) | audio | 1 | 1 (OpenAI) | 1 | ~$0.00025 / output-second, OpenAI |
| [MiniMax Speech-02 HD](https://opengen.dev/minimax/speech-02-hd) | audio | 1 | 2 (MiniMax, fal) | 2 | $0.10 / character-1k, MiniMax |
| [Alibaba CosyVoice v3](https://opengen.dev/alibaba/cosyvoice-v3) | audio | 2 | 1 (Alibaba Cloud) | 4 | $0.013 / character-1k, Alibaba Cloud |
| [Qwen3-TTS](https://opengen.dev/qwen/qwen3-tts) | audio | 2 | 2 (Alibaba Cloud, Replicate) | 3 | $0.01 / character-1k, Alibaba Cloud |
| [Grok TTS](https://opengen.dev/xai/grok-tts) | audio | 1 | 3 (xAI, fal, Atlas Cloud) | 3 | $0.015 / character-1k, xAI |
| [MiniMax Speech 2.8](https://opengen.dev/minimax/speech-2.8) | audio | 2 | 5 (MiniMax, fal, Pika, Replicate…) | 10 | $0.042 / character-1k, Atlas Cloud |
| [Seed TTS 3.0](https://opengen.dev/bytedance/seed-tts-3.0) | audio | 1 | 2 (BytePlus, fal) | 3 | $0.02 / character-1k, BytePlus |
| [Seed Audio 1.5](https://opengen.dev/bytedance/seed-audio-1.5) | audio | 1 | 3 (BytePlus, fal, Atlas Cloud) | 3 | $0.0025 / output-second, BytePlus |
| [Eleven v4](https://opengen.dev/elevenlabs/eleven-v4) | audio | 2 | 5 (ElevenLabs, Runway, fal, Pika…) | 10 | $0.03 / character-1k, Runway |
| [Eleven v3](https://opengen.dev/elevenlabs/eleven-v3) | audio | 1 | 4 (ElevenLabs, fal, Runway, Atlas Cloud) | 4 | $0.08 / character-1k, ElevenLabs |
| [Eleven Multilingual v2](https://opengen.dev/elevenlabs/multilingual-v2) | audio | 1 | 4 (ElevenLabs, fal, Pika, Runway) | 4 | $0.08 / character-1k, ElevenLabs |
| [Eleven Turbo v2.5](https://opengen.dev/elevenlabs/turbo-v2.5) | audio | 1 | 3 (ElevenLabs, fal, Pika) | 3 | $0.04 / character-1k, ElevenLabs |
| [Eleven Flash v2.5](https://opengen.dev/elevenlabs/flash-v2.5) | audio | 1 | 1 (ElevenLabs) | 1 | $0.04 / character-1k, ElevenLabs |
<!-- series:end -->

## Rebuild

With Node 18 or later:

```sh
node build.mjs
```

The script has no dependencies and needs no account or key. It reads https://opengen.dev/v1/pricing and the public model details, then overwrites the three data files and the generated parts of this README. It stops without writing if a price is not a positive whole number of micro-USD or if the live price lists disagree. It also prints the terms behind each row of the price gap table, to read before publishing.

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0). Compiled by [OpenGen](https://opengen.dev). Each supplier's own terms and model licenses still apply.
