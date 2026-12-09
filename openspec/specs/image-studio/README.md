# Image Studio

Image Studio is the Labs route where a prompt becomes an image on the visitor's own graphics card. The model is downloaded once, when the visitor presses Download beside its stated cost, and nothing they type leaves the device.

## Key concepts

- **Neta Lumina on WebGPU** — an anime model under Apache-2.0, with its text encoder under the Gemma terms, run by ONNX Runtime Web in a dedicated worker, so there is no server and no cost per image.
- **A hosted model** — our own converted build, published as content-addressed objects under the [hosted-assets](../architecture/hosted-assets/design.md) lock and held in the browser's cache.
- **A package without a runtime** — `image-diffusion` holds the pipeline and takes the sessions from its caller, so its tests need no graphics card.

## Pages

- [Models](models/design.md) — the device check, the download beside its cost, the load and the runtime's wasm.
- [Conversion](conversion/design.md) — the converter that makes the published build from the official release.
- [Generation](generation/design.md) — the worker, the pipeline over four sessions, a picture start, and its cancel and refusal rules.
- [Workspace](workspace/design.md) — the studio page: the landing page, the image, the composer and the settings panel.
- [Saved image](saved-image/design.md) — the settings written into the PNG the visitor saves.

Open work: [picture follow-ups](../../changes/image-studio-picture-followups/proposal.md). Decided ideas: [deferred](../../deferred/image-studio/), such as [reference models](../../deferred/image-studio/reference-models/design.md), and [rejected](../../rejected/image-studio/), such as visitor LoRA files.

## Shipped log

- **Image generation in the browser** — the route, the `image-diffusion` package, the converter and the published int8 build.
- **The anime model** — Neta Lumina replaces Z-Image Turbo, converted, hosted and measured at 1024 px.
- **The studio's workspace layout** — the image and prompt in the main column, the settings in a drawer, and a narrow window scrolling inside its own region.
- **Starting from a picture** — a picture the visitor chooses starts the image at a strength they set, read on the device and never saved into the image.
