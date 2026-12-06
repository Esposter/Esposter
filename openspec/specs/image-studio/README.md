# Image Studio

Image Studio is the Labs route where a prompt, and the visitor's own LoRA files, become an image on the visitor's own graphics card. The model is downloaded once, after the visitor confirms its cost, and nothing they type or add leaves the device.

## Key concepts

- **Z-Image Turbo on WebGPU** — a distilled open model under Apache-2.0, run by ONNX Runtime Web in a dedicated worker, so there is no server and no cost per image.
- **A hosted model** — our own converted build, published as content-addressed objects under the [hosted-assets](../architecture/hosted-assets/design.md) lock and held in the browser's cache.
- **LoRA slots** — empty low-rank inputs exported beside the denoiser's layers, filled at run time from a file the visitor brings.
- **A package without a runtime** — `image-diffusion` holds the pipeline and takes the sessions from its caller, so its tests need no graphics card.

## Pages

- [Models](models/design.md) — the device check, the confirmed download, the runtime's wasm and the converted weights.
- [Generation](generation/design.md) — the worker, the pipeline over three sessions and the saved image.
- [LoRA](lora/design.md) — reading a file, mapping it to slots and combining several.

No open work. Decided ideas: [deferred](../../deferred/image-studio/).

## Shipped log

- **Image generation in the browser** — the route, the `image-diffusion` package, the converter and the published int8 build.
