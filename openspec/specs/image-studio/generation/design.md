# Image Studio generation

A prompt, a seed, a size and a step count become an image in a worker, one denoising step at a time.

## How it works

```mermaid
flowchart TD
  prompt["Prompt, seed, size, steps, LoRAs"] --> encode["Text encoder"]
  encode --> step["One denoiser call<br/>LoRA slots filled"]
  step --> cancel{"Cancelled?"}
  cancel -->|yes| stopped["Stops, the last image stays"]
  cancel -->|no| more{"Steps left?"}
  more -->|yes| step
  more -->|no| decode["Decoder: latent to pixels"]
  decode --> image["Shown, and saved as PNG with its settings"]
  step -->|the GPU fails| release["Sessions released<br/>the message says to try a smaller size"]
```

The worker creates one ONNX Runtime Web session each for the text encoder, the denoiser and the decoder, with each graph's weights loaded as external data. `image-diffusion` drives them: it encodes the prompt, draws the starting noise from the seed so a seed reproduces an image on the same device, runs the flow-matching sampler and decodes the latent. Z-Image Turbo needs no classifier-free guidance, so a step is one denoiser call.

The sessions speak one contract, which the converter matches, its tensor names being `SessionTensor`'s:

- the text encoder takes the prompt's tokens and their mask and returns the prompt's embeddings;
- the denoiser takes the latent, the time (one minus the step's sigma), the embeddings and the [slot feeds](../lora/design.md), and returns the velocity, which is the reference transformer's output with its sign flipped;
- the decoder takes the final latent and returns the image in [-1, 1], its graph holding the VAE's scaling and shift.

The tokenizer is the caller's, since the package does not carry Qwen's. After each step, and once more after decoding, the pipeline reads the cancel signal, and leaving the page raises it, which reaches [LoRAs still combining](../lora/design.md) too. The worker runs one load or generation at a time, so a page opened again waits its turn rather than releasing sessions in use. Each side of an image is a multiple of `IMAGE_SIZE_STEP`. A lost device or a refused allocation releases the sessions, and the next generation creates them again. WebGPU tells a page nothing about a card's memory, so the form starts at a small size the visitor can raise; fitting a model onto a small card is [deferred](../../../deferred/image-studio/low-memory-mode/design.md).

A saved PNG carries the prompt, seed, size, steps, model and each LoRA's name and strength in `iTXt` chunks.

## Key files

| File                                                               | Role                                                           |
| :----------------------------------------------------------------- | :------------------------------------------------------------- |
| `packages/image-diffusion/src/pipeline/generateImage.ts`           | the pipeline over the three sessions, with progress and cancel |
| `packages/image-diffusion/src/png/writePngParameters.ts`           | the settings written into the PNG                              |
| `apps/web/app/workers/imageStudio.ts`                              | the worker's entry                                             |
| `apps/web/app/services/imageStudio/worker/generate.ts`             | one generation, and the release after a GPU failure            |
| `apps/web/app/composables/imageStudio/useImageStudioGeneration.ts` | the page's side of a generation                                |
| `apps/web/app/components/ImageStudio/PromptForm.vue`               | prompt, seed, size and steps                                   |
| `apps/web/app/components/ImageStudio/Result.vue`                   | the image and its save button                                  |

## Notes

- No test turns a prompt into a recognisable image, because CI has no graphics card; a change to the contract, the converter or the runtime is checked by driving the page on a machine that has one.
- On a high-end desktop card a step at the model's native size takes about ten seconds, and a small image is made in about a quarter of a minute.

## Decisions

- **The visitor's GPU over a server.** The Cloudflare estate has no GPU we control, Workers AI runs only its own catalogue, and a visitor's LoRA would have to leave the device.
- **A package with the caller's session.** The pipeline builds its tensors from `onnxruntime-common` and the worker brings `onnxruntime-web`, so its pure parts are tested under Node with fake sessions. Transformers.js has no pipeline for this model.
- **The native WebGPU build (`onnxruntime-web/webgpu`), not JSEP.** The JSEP build cannot create the int8 denoiser's session, since its `MatMulNBits` takes narrower weights only, and the JSPI variant was no faster than the build whose wasm is already hosted.
- **`iTXt` over "tEXt".** A "tEXt" chunk holds only Latin-1, so a Japanese prompt would be lost.
- **Images for the session only.** A stored gallery is a second feature with its own quota and deletion, and a saved PNG keeps what the visitor wants.

## Sources

- [webnn/Z-Image-Turbo](https://huggingface.co/webnn/Z-Image-Turbo/blob/main/README.md) — an ONNX port run in a browser, showing the model's graphs export and run there.
- [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) — the browsers its WebGPU backend lists.
