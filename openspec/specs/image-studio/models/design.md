# Image Studio models

The model reaches a visitor's device once, only after they press its Download button beside the cost it states, and every later visit loads it from there.

## How it works

```mermaid
flowchart TD
  open["Page opens"] --> gpu{"WebGPU adapter<br/>with shader-f16?"}
  gpu -->|no| unsupported["Notice naming Chrome and Edge<br/>no download offered"]
  gpu -->|yes| held{"Every file of the lock<br/>in the cache?"}
  held -->|yes| load["Create the sessions in the worker"]
  held -->|no| ask["Setup card: size, time, free space<br/>Download button names the size"]
  ask --> room{"Free space known<br/>and too small?"}
  room -->|yes| short["Download disabled, the card says how much is missing"]
  room -->|no| accept{"Download pressed?"}
  accept -->|no| ask
  accept -->|yes| fetch["Ask to persist storage, and fetch the missing files"]
  fetch -->|cancelled| ask
  fetch --> load
```

### The download

The setup card states the size left to fetch, read from the lock, so files held from an interrupted download are not counted again. Its time estimate is quoted at `REFERENCE_DOWNLINK_MBPS`, named beside it so a reader can scale it to their own line. The connection's `downlink` is not read, since Chrome caps it far below a home line.

The free space comes from `navigator.storage.estimate()`. Chrome answers every site with the same ceiling whatever its disk holds, adding the site's usage on top, and the model is larger than that ceiling. A figure at or over it therefore reads as unknown, and the card says so rather than disabling the download.

Pressing Download asks the browser to persist the storage, beside the download rather than before it, so a permission prompt cannot hold the transfer. Hosted assets plans the files the cache lacks, reports progress, takes an abort signal for the Cancel button and keeps what it finished.

### The runtime's wasm

ONNX Runtime Web's asyncify wasm is over both the size Cloudflare accepts for a static asset and the size a hosted object may be. The Vite config resolves `onnxruntime-web` through its extern-wasm export condition, so the bundle emits only the glue module. `pnpm -C scripts image-studio runtime` cuts the installed wasm in two parts, published in the `image-studio` scope beside the model. Each part's name carries its index and the total, as `<name>.part<n>of<total>.wasm`, so the count travels with the parts: the hosted-assets lock records only each object's bytes and hash, so the page takes the total from the names and refuses a lock that names fewer parts than the total. `configureOrtRuntime` joins them from the cache before the first session, and a part the cache lacks fails the load. The names carry no version, and a test holds the committed lock to the installed runtime's bytes, so a runtime bump cannot ship ahead of its parts.

### The weights

`pnpm -C scripts image-studio convert` reads the official release, checks that the licence the release declares is Apache-2.0 or MIT and that each component is there, and exports the denoiser, the text encoder and the decoder to ONNX. It quantizes the denoiser and the text encoder to int4 and to int8, measures each against the PyTorch reference on fixed prompts and seeds, and names the smaller build under `MAX_RELATIVE_DIFFERENCE`. The int4 denoiser measured far over that bar, so the published build is int8. The command then stages the named build, with its licence and notice, into the folder that is published, and deletes its exports and builds. A run that stops or names none keeps them, to resume from.

The export is Python run by `uv`, each entry script pinning its dependencies inline, so the repository keeps no Python environment. What the export had to change:

- **Object size.** Weights are written as data files under `HOSTED_OBJECT_MAX_BYTES`. The denoiser's large matrices are split along their output dimension and joined again, and the text encoder's vocabulary table is held in row chunks.
- **Real arithmetic for the rotary embedding.** ONNX has no complex tensors, so the export computes it as cosine and sine pairs and restores diffusers' code afterwards.
- **Layers with a bias** are written by the exporter as a Gemm, which the quantizer turns into a quantized multiply and an add.
- **Prompt length** is read from the tensor's shape, so one graph takes any prompt and any image size.

Publishing is `hosted-assets publish image-studio`, which takes that git-ignored folder as it is. A file the folder lacks leaves the lock, so a machine that did not stage both the model and the runtime restores it with `hosted-assets pull image-studio --all` first.

## Key files

| File                                                               | Role                                                  |
| :----------------------------------------------------------------- | :---------------------------------------------------- |
| `apps/web/app/components/ImageStudio/Index.vue`                    | the page: one status from device check to studio      |
| `apps/web/app/components/ImageStudio/Setup.vue`                    | the cost beside Download, then progress and Cancel    |
| `apps/web/app/models/imageStudio/ImageStudioStatus.ts`             | the statuses the page shows, one at a time            |
| `apps/web/app/services/imageStudio/readFreeStorageBytes.ts`        | the free space, or unknown                            |
| `apps/web/app/services/imageStudio/readImageStudioSessionFiles.ts` | the file layout the page reads from the lock          |
| `apps/web/app/services/imageStudio/worker/configureOrtRuntime.ts`  | joins the wasm and names the glue                     |
| `apps/web/shared/generated/hostedAssets/imageStudioLock.json`      | the committed lock of the model and the runtime parts |
| `scripts/src/services/imageStudio/commands/imageStudioCommand.ts`  | the tool that stages the model and the runtime        |
| `scripts/src/services/imageStudio/convertImageStudioModel.ts`      | export, quantize, measure, stage a build and clean up |

## Notes

- A model update that changes every weight file costs every returning visitor the whole download again, so a converter change ships only when it improves the images or their speed.
- The browser's storage partitioning gives each site its own copy, so a visitor who used another Z-Image demo still downloads ours.

## Decisions

- **Z-Image Turbo.** It is the strongest open model whose licence allows a public page, at the cost of a larger download and a slower step than Anima. Models whose licences do not allow one wait in [licensed models](../../../deferred/image-studio/licensed-models/design.md).
- **Our bucket over Hugging Face at run time.** A third party's uptime and rate limits would sit in front of every first visit, and a build's quantization could not be pinned. Apache-2.0 allows redistribution with its licence and notice kept beside the weights.
- **A button beside its cost over a dialog.** Downloading on page load was rejected because a visitor who only looks would pay for the model. The Download button sits beside the size, time and free space it states, so pressing it is the consent and a second dialog would only ask again. A browser permission prompt is not used because it states no size or time.

## Sources

- [anima-webgpu](https://github.com/joykst96/anima-webgpu) — the ONNX export of its DiT, which the denoiser export adapts; its code is MIT.
- [Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo/blame/main/README.md) — the model, its distillation and its licence.
- [diffusers' Z-Image transformer](https://github.com/huggingface/diffusers/blob/v0.43.0/src/diffusers/models/transformers/transformer_z_image.py) — the class the denoiser export wraps and patches; its code is Apache-2.0.
- [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/) — the WebGPU execution provider and external data loading.
