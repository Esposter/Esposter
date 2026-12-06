# Image Studio

A single route where a prompt and the user's own LoRAs become an image on the visitor's own graphics card. The model is downloaded once, after the user confirms it, and nothing the user types or uploads leaves the device.

## Scope

Nothing in the repository generates an image today. This change adds:

- the `image-diffusion` package, which holds the pipeline;
- a `scripts` command that converts and publishes the weights;
- the Image Studio route, with its entry in the product list's Labs group.

The model is Z-Image Turbo. Other models, a gallery kept across visits, editing and a server fallback are all outside it (the proposal's "Not in this change").

## How it works

```mermaid
flowchart TD
  open["Page opens"] --> gpu{"WebGPU adapter<br/>with shader-f16?"}
  gpu -->|no| unsupported["Unsupported notice<br/>nothing downloads"]
  gpu -->|yes| held{"Model's files all<br/>in the hosted cache?"}
  held -->|yes| load["Load the sessions in the worker"]
  held -->|no| ask["Download button names the size"]
  ask --> confirm["Confirmation dialog<br/>size, space, time estimate, licence"]
  confirm --> room{"storage.estimate<br/>has room?"}
  room -->|no| short["Dialog says how much space is missing<br/>confirm stays disabled"]
  room -->|yes| accept{"User confirms?"}
  accept -->|no| ask
  accept -->|yes| persist["storage.persist, then fetch the missing files<br/>progress bar: bytes, time left, cancel"]
  persist -->|cancelled| ask
  persist --> load
  load --> prompt["Prompt, seed, size, steps, LoRAs"]
  prompt --> encode["Text encoder"]
  encode --> step["One denoising step<br/>LoRA slots filled"]
  step --> cancel{"Cancelled?"}
  cancel -->|yes| stopped["Generation stops, no image"]
  cancel -->|no| more{"Steps left?"}
  more -->|yes| step
  more -->|no| decode["Decoder, latent to pixels"]
  decode --> image["Image shown, saved as PNG with its settings"]
```

### The models

The page reads WebGPU first. With no adapter, or an adapter without `shader-f16`, it shows a notice naming the browsers that run the page, Chrome and Edge, and it never offers a download. WebGPU tells a page nothing about a card's memory, so the page starts at a small image size the reader can raise, and a generation the card cannot hold says to try a smaller one. Switching the model's parts on and off the card for a small one is [deferred](../../deferred/image-studio/low-memory-mode/design.md).

**Nothing downloads until the user confirms.** The model card shows a "Download" button that names the model's size. Pressing it opens a confirmation dialog built on the app's dialog shell. The dialog shows:

- the download size, read from the lock;
- the space the model takes, the same figure, since the cache holds the files as they were sent;
- the free space `navigator.storage.estimate()` reports, or that the browser does not say;
- a time estimate at `REFERENCE_DOWNLINK_MBPS`, named beside it so a reader can scale it to their own line. The connection's `downlink` is not used, since Chrome caps it far below a home line;
- the model and its licence, Apache-2.0.

Part of the model already held from an interrupted download is left out of the size, so the dialog asks for what is left.

Confirm is disabled, and the dialog says how much space is missing, when the estimate leaves too little room. An estimate at 10 GiB or more is no answer: Chrome gives every site that figure whatever its disk holds, so treating it as the room would block every download. Confirming calls `navigator.storage.persist()`, so the browser does not evict the model under storage pressure, and then starts the download. The progress bar shows the bytes held out of the total, the time left and a Cancel button. Cancelling keeps the files already finished, so the next confirmation shows only what is left.

The files are the model's ONNX graphs and their external weight files. These are content-addressed objects under the hosted-assets lock for the `image-studio` scope, served from our public bucket and held in the hosted cache. Hosted assets already plans a download as the files the cache lacks, reports progress and evicts the files a newer lock no longer names. So a resumed download fetches only the missing files, and a model update fetches only the files that changed. Its preload cannot be stopped once started, so this change gives it an abort signal: a cancelled preload stops requesting files and keeps the ones it finished. The page adds the dialog, the space check and the persistence request around it.

### Generation

The sessions live in a dedicated Web Worker, so a step never blocks the page. The worker creates one ONNX Runtime Web session for each of the text encoder, the denoiser and the decoder, on the WebGPU execution provider, from the cached files. It uses ONNX Runtime's external data option, because each graph's weights exceed a single protobuf's two-gigabyte limit.

`image-diffusion` drives the sessions:

1. It encodes the prompt.
2. It draws the starting noise from the seed with a seeded generator, so a seed reproduces an image on the same device.
3. It runs the flow-matching sampler for eight steps. Z-Image Turbo is distilled to need no classifier-free guidance, so each step is a single denoiser call.
4. It decodes the latent to pixels.

The sessions speak one contract, which the converter must match. The text encoder takes `input_ids` and `attention_mask` and returns `prompt_embeds`. The denoiser takes `latent`, `timestep` (one minus the step's sigma, the reference pipeline's normalised time), `prompt_embeds` and the LoRA slot feeds, and returns `velocity`: the reference transformer's output with its sign flipped, which is the direction the sampler steps along. The decoder takes the final `latent` and returns `image` in [-1, 1], and its graph includes the VAE's latent scaling and shift. The tokenizer is the consumer's, passed in with the prompt, since the pipeline does not carry Qwen's tokenizer.

Each slot is three denoiser inputs, `<slot>.down`, `<slot>.up` and `<slot>.scale`, and the graph has no default for any of them, so the page feeds every slot: one no LoRA fills takes zeros at a scale of zero.

The files have one layout, which the converter writes and the page reads, in the model's folder `z-image-turbo/` under the scope: `text_encoder.onnx`, `denoiser.onnx` and `decoder.onnx`, each graph's weight shards as `<graph>-<index>.bin` beside it, which the graph refers to by bare file name, and `tokenizer.json`.

After each step it reports progress and reads the cancel flag, so a cancellation lands within one step. A lost GPU device, or an allocation the GPU refuses, fails the generation with a message suggesting a smaller size, and the sessions are rebuilt before the next generation.

An image is saved as a PNG whose `iTXt` chunks carry the prompt, the seed, the size, the steps, the model and each LoRA's file name and strength.

### The runtime's wasm

ONNX Runtime Web's WebGPU build would emit its asyncify wasm into the bundle, which is 27.42 MiB: over the 25 MiB Cloudflare refuses for a static asset, and over the 16 MiB a hosted object may be. So the wasm is hosted, and the bundle does not emit it.

- **The bundle emits the glue only.** The Vite config resolves `onnxruntime-web` through its `onnxruntime-web-use-extern-wasm` export condition, whose build names no wasm. The glue module, `ort-wasm-simd-threaded.asyncify.mjs`, is the one file the bundle emits, and the worker takes its url from `?url`.
- **Two hosted parts.** The installed 1.31.1 wasm is cut at its midpoint into `ort-wasm-simd-threaded.asyncify.1.31.1.part0.wasm` and `part1`, each 13.71 MiB. Their concatenation is the installed file, byte for byte. The product is `image-studio` in `scripts`, a files product under the `image-studio` scope, and its folder is gitignored, so only its lock is committed. `hosted-assets publish image-studio` stores both parts in both environments, and `hosted-assets pull image-studio` restores them on another machine. A new ONNX Runtime version is cut again, and its parts carry the new version in their names.
- **The parts are the page's files.** They are lock objects, so the preload set holds them with the model: the confirmation's size counts them, and the progress and the cache cover them. `readImageStudioSessionFiles` finds each file by the key under the scope, which is how every files product's lock names its files.
- **The worker joins them before the first session.** `configureOrtRuntime` reads both parts from the hosted cache, joins them in order into `env.wasm.wasmBinary`, and sets `env.wasm.wasmPaths` to `{ mjs }` with the glue url. Nothing downloads there: a part the cache lacks fails the load.
- **The policy admits both reads.** The glue is same-origin, which the `'self'` source of `script-src-elem` admits. The parts are fetched from the hosted origin, which `connect-src` lists for the preload.

### LoRAs

The converter exports the denoiser with an empty low-rank slot beside each linear layer a LoRA can target, at a fixed rank of 48, the rank anima-webgpu settled on for its slots. Each slot's down and up matrices, and one scale, are inputs to the graph. The base weights never change, so a LoRA costs no re-export and no re-quantizing.

The page reads an uploaded `.safetensors` file in the worker, through the File API, and it never fetches anything with it. `image-diffusion` then:

1. maps the file's keys, in the forms Z-Image LoRAs are published in (the kohya `lora_unet_…` form and the `diffusion_model.` form), to slot names;
2. lists every key that maps to no slot, such as text-encoder keys or LoKr factors, and shows that list beside the LoRA;
3. refuses the file when none of its keys map, naming the file as made for another model.

One LoRA fills the slots directly, and its strength is the scale input, so moving its slider changes the next image without redoing any work. Several LoRAs are combined per layer:

1. each LoRA's change to the layer's weight is scaled by its strength;
2. the changes are summed;
3. the sum is truncated back to rank 48 by a singular value decomposition, in the worker.

The worker keeps the last combination and reuses it until a file or a strength changes. Combining one rank-32 file over the slots takes 0.2 s on the development machine, two take 26 s and four 79 s, so every image would otherwise pay that again.

A LoRA whose rank exceeds 48, or several whose summed rank does, loses its smallest components in that truncation. The design accepts this loss, and the LoRA panel says so when it happens.

A layer's own rank is bounded at 128. A layer over it is refused, its keys listed as skipped, rather than truncated, and a file none of whose layers fits is refused as not fitting the slots. The truncation's cost grows with the cube of the rank: on the development machine one layer took 0.29 s at rank 128, 1.1 s at 256 and 11.5 s at 512, and a LoRA pays that once for each slot it touches, so a file at 512 would hold the page for minutes. 128 is nearly three times the slot rank and the largest power-of-two bound whose layers combine in under a second. The bound is per layer: several LoRAs that each stay under it can still sum past it on one slot, and that sum is truncated as above, at the same cubic cost.

### The weights

The conversion command in `scripts` reads the official Z-Image Turbo release and exports its denoiser with LoRA slots, its text encoder (Qwen3-4B) and its decoder to ONNX, quantized to int4 and int8. It checks each component's licence as it reads it, and refuses a component whose licence is not Apache-2.0 or MIT. The graphs are written by Python entry scripts under `scripts/src/imageStudio/convert/`, each a single file that `uv` runs with its dependency versions pinned in its inline block. They import a few shared helper modules from the same folder, so the repository keeps no Python environment of its own. The export and the quantizing run on the CPU, so their cost is memory and disk rather than GPU time. Once a build is selected, the command deletes its fp32 exports and the builds it rejected, tens of gigabytes nothing reads again; a run that stops or selects nothing keeps them, to resume from. The downloaded release is the caller's, and is deleted once the build is published.

No browser port of Z-Image Turbo carries LoRA slots, so the command builds them, taking the slot construction from anima-webgpu's converter, which is MIT. The command measures each build's denoiser calls and its text encoder against the PyTorch reference on fixed prompts and seeds, and names the smaller build whose relative difference stays under 3%, the upper end anima-webgpu reports for its own distilled preset. The int4 build is estimated at 5.5 to 6 GB, about 3 GB for the denoiser and 2 GB for the text encoder, but that figure is an estimate from the parameter counts until the command measures it.

The converter found these facts, which differ from the plan above:

- **Object size.** Hosted assets refuse an object over `HOSTED_OBJECT_MAX_BYTES` (`scripts/src/services/hostedAssets/constants.ts`), so each graph's weights are written as data files below it. The denoiser's large matrices are split along their output dimension and joined by a Concat node, and the text encoder's vocabulary table is held as fp16 row chunks, gathered and summed under a mask. A tensor still over the cap fails the conversion rather than being written.
- **Real arithmetic for the rotary embedding.** ONNX has no complex tensors, and diffusers computes Z-Image's rotary embedding in complex numbers. The denoiser export rewrites it as cos and sin pairs for the export only, and restores diffusers' own code afterwards. The self-test checks the rewrite against the PyTorch output.
- **Linear layers with a bias.** The exporter writes such a layer as a Gemm, not a MatMul. The quantizer converts a plain Gemm to MatMulNBits followed by an Add of the bias, and refuses a Gemm that scales or transposes its input.
- **Graph metadata.** The exporter records each node's Python stack. The converter clears it before saving, since on the tiny denoiser it was most of the graph's bytes, and a graph of thousands of nodes would otherwise approach the object cap.
- **Dynamic prompt length.** diffusers calls `len()` on the prompt, and that call fixes the length a graph accepts. For the export the length is read from the tensor's shape instead, so one graph takes any prompt length and any latent size.
- **Slot names.** A slot is named by its module path, such as `layers.0.attention.to_q`, and its feeds are `<slot>.down`, `<slot>.up` and `<slot>.scale`. The targets are the attention projections and feed-forward layers of the main, noise-refiner and context-refiner stacks; the adaLN modulation layers take no slot.
- **Gating.** A build is named only when both its denoiser and its text encoder measure under the bar. Each measurement runs in its own process, so the PyTorch reference for one component is not held in memory beside another's.
- **Publishing is separate.** The command writes builds under the machine cache and names the smaller one, and it has no publish flag. Publishing through hosted assets is task 3.2, which also needs content types for `.onnx` and `.bin` files, since hosted assets' table does not map them yet.

## Decisions

- **Z-Image Turbo as the model.** It is the strongest open model whose licence allows a public page. Its Apache-2.0 licence allows hosting converted weights and any use of the page, paid or not. Its six billion parameters make it a larger download and a slower step than Anima, which is the cost of that licence.
- **Anima and Qwen-Image 2.1 deferred.** Anima's licence (CircleStone Non-Commercial, section 1(c)) excludes any use in direct interaction with third-party end users, paid or not, and counts hosting as distribution. Qwen-Image 2.1's licence allows research or evaluation only. Neither can back a public page without a licence from its maker, so both wait in [licensed models](../../deferred/image-studio/licensed-models/design.md).
- **The visitor's GPU over a server.** The Cloudflare estate has no GPU we control. Workers AI runs only its own catalogue, and a user's LoRA would have to leave the device to reach it. Running on the client costs nothing per image and keeps every prompt and LoRA private.
- **Our bucket over Hugging Face at run time.** A third party's uptime and rate limits would sit in front of every first visit. We could not pin a build's quantization. And the browser's storage partitioning means no visitor arrives with a copy cached from another site anyway. Hosted assets already gives content addressing, resumption and eviction. Hosting the converted weights is redistribution, which Apache-2.0 allows with its licence and notice kept beside them.
- **A confirmed download over a silent one.** A download of gigabytes is the visitor's bandwidth and disk, so it starts only from a dialog that states its cost. Downloading on page load was rejected, because a visitor who only looks at the page would pay for the model. A browser permission prompt was rejected too, because it shows no size or time.
- **Slot graphs over merging a LoRA into the weights.** Merging on the device would dequantize and requantize six billion weights for every LoRA change. Exporting a model per LoRA cannot take a file the user brings. Slots keep the base weights fixed and make one LoRA's strength a single input.
- **A package with the consumer's session, as `pitch-transcription` does.** `image-diffusion` builds its tensors from `onnxruntime-common`, and the worker brings `onnxruntime-web`. So the pipeline's pure parts (key mapping, the truncation, the sampler, the PNG chunk) are tested under Node with fake sessions, and no test needs a GPU. Transformers.js, already in the catalog, has no pipeline for these models.
- **The native WebGPU build of ONNX Runtime Web (`onnxruntime-web/webgpu`), not its JSEP build.** Timed on the owner's GPU: the JSEP build cannot create the denoiser's session, since its `MatMulNBits` takes 2 and 4 bit weights only and the selected build is int8. The native build runs a 1024×1024 step in about 10 to 12 seconds there, and its JSPI variant matches it, so the page keeps the build whose wasm it already hosts.
- **No bound on several LoRAs' summed rank.** A cap on the sum would refuse a stack a reader wants, while its cost is one wait in the worker, with the page still responding, until a file or a strength changes. `LORA_MAX_RANK` (`packages/image-diffusion/src/constants.ts`) caps each file's layer alone.
- **`iTXt` over `tEXt` for the settings.** A prompt is text in any script, and `tEXt` holds only Latin-1, so a Japanese prompt would be written as garbage or refused. `iTXt` is PNG's own UTF-8 text chunk, uncompressed here, and the settings are read by any reader that reads PNG text.
- **Images for the session only.** A stored gallery is a second feature with its own quota and deletion. Saving a PNG with its settings keeps every image the user wants.

## Key files

| File                                                               | Role                                                              |
| :----------------------------------------------------------------- | :---------------------------------------------------------------- |
| `packages/shared/src/models/router/RoutePath.ts`                   | gains the Image Studio route                                      |
| `apps/web/app/services/app/ProductGroups.ts`                       | lists Image Studio in the Labs group                              |
| `pnpm-workspace.yaml`                                              | the catalog gains `onnxruntime-web`                               |
| `AGENTS.md`                                                        | the package table gains the `image-diffusion` row                 |
| `packages/hosted-assets/src/composables/useHostedAssetsPreload.ts` | the preload takes an abort signal, so a download can be cancelled |
| `scripts/package.json`                                             | the conversion command's script                                   |
| `apps/web/configuration/vite.ts`                                   | resolves `onnxruntime-web` through its extern-wasm condition      |
| `apps/web/app/services/imageStudio/configureOrtRuntime.ts`         | sets the runtime's wasm and glue before the first session         |
| `apps/web/app/services/imageStudio/readOrtWasmBinary.ts`           | joins the cached parts into the wasm                              |
| `scripts/src/services/imageStudio/constants.ts`                    | the `image-studio` files product, its lock and its folder         |
| `apps/web/shared/generated/hostedAssets/imageStudioLock.json`      | the committed lock of the hosted runtime parts                    |

The package, the page and the command are new files:

```text
packages/image-diffusion/
  package.json, README.md, tsdown.config.ts, vitest.config.ts, tsconfig.json
  src/
    safetensors/   readSafetensors: header and tensors from bytes
    lora/          mapLoraKeys, combineLoras (scale, sum, truncated SVD), fillLoraSlots
    sampler/       flow-matching schedule and step, seeded noise
    pipeline/      generateImage over the three sessions, progress and cancel
    png/           writePngParameters: the iTXt chunks
apps/web/app/
  pages/image-studio.vue
  components/ImageStudio/   ModelCard, DownloadConfirmDialog, DownloadProgress, PromptForm, LoraPanel, ImageResult
  workers/imageStudio.ts    the sessions and the pipeline, off the main thread
scripts/src/imageStudio/
  convertModel.ts           the conversion command: export, quantize, measure, name the smaller build, skipping a step a
                            finished run marked and making all over with --fresh
  writeLoraSlots.ts         the slot command: the web app's LoRA slot list, written from a build's denoiser graph
  convert/                  the uv scripts it runs: exports, LoRA slots, their listing, quantize, shard, measure
scripts/src/services/imageStudio/   the command's steps: licence check, uv runs, measurement, the bar
scripts/src/models/imageStudio/     the shapes of a measured build and of the report
```

## Notes

- The download size is the cost a visitor sees, so a model update that changes every weight file costs every returning visitor the full download again. A converter change therefore ships only when it improves the images or their speed.
- The browser's storage partitioning means each site keeps its own copy, so a visitor who used another Z-Image demo still downloads ours.
- Tests cannot cover the real run, a prompt becoming a recognisable image on a GPU, because CI has none. That run is task 4.3's driven-browser check on the owner's machine, with the timings recorded in the commit body.

## Sources

- [anima-webgpu](https://github.com/joykst96/anima-webgpu) — the ONNX export with rank-48 LoRA slots, the multi-LoRA merge by summed change and SVD, the per-call difference against the reference and the note on ONNX Runtime Web's two WebGPU builds; its code is MIT.
- [Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo/blame/main/README.md) — the model, its parameter count, its eight-step distillation and its Apache-2.0 licence.
- [webnn/Z-Image-Turbo](https://huggingface.co/webnn/Z-Image-Turbo/blob/main/README.md) — an ONNX port run by ONNX Runtime Web on WebNN and WebGPU, which shows the model's graphs export and run in a browser.
- [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/) — the WebGPU execution provider and external data loading.
- [diffusers' Z-Image transformer](https://github.com/huggingface/diffusers/blob/v0.43.0/src/diffusers/models/transformers/transformer_z_image.py) — the class the denoiser export wraps, whose padding, length and rotary code the export patches; its code is Apache-2.0.
- [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) — the browsers its WebGPU backend lists.
