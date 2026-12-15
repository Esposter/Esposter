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

Pressing Download asks the browser to persist the storage, beside the download rather than before it, so a permission prompt cannot hold the transfer. Hosted assets plans the files the cache lacks, reports progress, takes an abort signal for the Cancel button and keeps what it finished. Once the downloads end, the cache is read back against the lock, so a file the browser accepted but does not keep fails the download with how many files are missing, and a retry plans only those. The progress bar shows the bytes held out of the total and the time left.

### The load

A load fills a bar as each of the four sessions reaches the graphics card. The download and the load are both waits long enough to be watched.

### The runtime's wasm

ONNX Runtime Web's asyncify wasm is over both the size Cloudflare accepts for a static asset and the size a hosted object may be. The Vite config resolves `onnxruntime-web` through its extern-wasm export condition, so the bundle emits only the glue module.

`pnpm -C scripts image-studio runtime` cuts the installed wasm in two parts, published in the `image-studio` scope beside the model. Each part's name carries its index and the total, as `<name>.part<n>of<total>.wasm`, so the count travels with the parts.

The hosted-assets lock records only each object's bytes and hash, so the page takes the total from the names and refuses a lock that names fewer parts than the total. `configureOrtRuntime` joins the parts from the cache before the first session, and a part the cache lacks fails the load.

The names carry no version, and a test holds the committed lock to the installed runtime's bytes, so a runtime bump cannot ship ahead of its parts.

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
| `scripts/src/services/imageStudio/commands/imageStudioCommand.ts`  | the tool that stages the runtime's parts              |

## Notes

- The browser's storage partitioning gives each site its own copy, so a visitor who used another copy of the model still downloads ours.

## Decisions

- **Neta Lumina.** It is an anime model whose licence allows a public page: Apache-2.0 for the denoiser and the autoencoder, and the Gemma terms for the text encoder, which the setup card states. Z-Image Turbo, a general model, does not know anime tags. Anima knows them, but its licence excludes a public page, so it waits in [licensed models](../../../deferred/image-studio/licensed-models/design.md).
- **One public Hugging Face repository, `Esposter/image-studio`, over our own buckets.** The converted build is 6.68 GB, which is past R2's free tier once it is stored in both environments' buckets, and it is the same in each. Both environments therefore read one copy, at `https://huggingface.co/Esposter/image-studio/resolve/main/<scope>/<sha256><ext>`, which `IMAGE_STUDIO_ORIGIN` names. Every path is the hash of its bytes, so a path never changes what it serves and the build stays pinned by the lock, which is what the rejected direction could not give. The accepted cost is that a first visit depends on Hugging Face's uptime and rate limits, and that the model has no development copy. Apache-2.0 allows redistribution with its licence and notice kept beside the weights, and the Gemma terms travel with the text encoder: the licences and notices are files of the same set, and the repository's model card, `scripts/src/imageStudio/convert/modelNotices/MODEL_CARD.md`, states them. The model card is the repository's `README.md`, uploaded once by hand since a publish touches only the `image-studio/` folder. Rejected: our own R2 buckets, which kept 13.4 GB across the two environments and cost more than the page earns, and a Hugging Face copy per environment, which would double the storage and add no guarantee, since the weights are public and the same.
- **A button beside its cost over a dialog.** Downloading on page load was rejected because a visitor who only looks would pay for the model. The Download button sits beside the size, time and free space it states, so pressing it is the consent and a second dialog would only ask again. A browser permission prompt is not used because it states no size or time.

## Sources

- [Neta Lumina](https://huggingface.co/neta-art/Neta-Lumina) — the model, its model card and its Apache-2.0 licence.
- [FLUX.1-schnell](https://huggingface.co/black-forest-labs/FLUX.1-schnell) — the autoencoder, under its Apache-2.0 licence.
- [Gemma Terms of Use](https://gemma.ai/resources/terms/) and [Gemma Prohibited Use Policy](https://gemma.ai/resources/prohibited-use/) — the text encoder's terms, copied into the notices.
- [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/) — the WebGPU execution provider and external data loading.
