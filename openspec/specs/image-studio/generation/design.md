# Image Studio generation

A prompt becomes an image in a worker, one denoising step at a time. Each image takes the seed, size and steps its settings hold, the step count defaulting to `DEFAULT_GENERATION_STEP_COUNT`.

## How it works

```mermaid
flowchart TD
  prompt["Prompt, negative prompt, seed, size, steps"] --> encode["Text encoder on the prompt, then the negative prompt"]
  encode --> step["One denoising step: the denoiser for the prompt, then for the negative prompt"]
  step --> cancel{"Cancelled?"}
  cancel -->|yes| stopped["Stops, the last image stays"]
  cancel -->|no| more{"Steps left?"}
  more -->|yes| step
  more -->|no| decode["Decoder: latent to pixels"]
  decode --> image["Shown, and saved as PNG with its settings"]
  step -->|the GPU fails| release["Sessions released<br/>the message says to try again with a smaller size or fewer steps"]
```

### Sessions

The worker creates one ONNX Runtime Web session each for the text encoder, the denoiser and the decoder, with each graph's weights loaded as external data. `image-diffusion` drives them. It draws the starting noise from the seed, so a seed reproduces an image on the same device, and it runs a DPM-Solver++ (2M) sampler over ComfyUI's linear_quadratic noise levels.

The model card's first sampler, ComfyUI's `res_multistep`, was measured against DPM-Solver++ (2M) at 1024 px, thirty steps and a guidance of 5, over two prompts and two seeds. It was at least as good in three pairs and softer in the face of the fourth, so the rule for replacing the sampler (at least as good in every pair) was not met and DPM-Solver++ (2M) stays.

The sessions speak one contract, which the conversion matches, its tensor names being `SessionTensor`'s:

- the text encoder takes the prompt's tokens and their mask and returns the prompt's embeddings;
- the denoiser takes the latent, the time (one minus the step's sigma) and the embeddings, and returns the velocity, which is the reference transformer's output with its sign flipped;
- the decoder takes the final latent and returns the image in [-1, 1], its graph holding the VAE's scaling and shift.

### Prompts

Each prompt, and the negative prompt, takes the reference workflow's system prefix before it is tokenized, and the text encoder runs on each. A prompt past `MAX_PROMPT_TOKENS` is refused before any encoder runs. The tokenizer is the caller's, since the package does not carry Gemma's. The default negative prompt also names `signature, watermark, artist name, text`: without them the model drew an artist's signature in the corner of an image at one seed, and with them that corner is clear while the other seed's image is no worse.

### Guidance

Classifier-free guidance at `GUIDANCE_SCALE` applies to every step, so each step calls the denoiser twice. The reason for applying it to every step is in Decisions.

### Cancelling and one run at a time

After each step, and once more after the last step and after decoding, the pipeline reads the cancel signal. Leaving the page raises it. The worker runs one load or generation at a time, so a page opened again waits its turn rather than releasing sessions in use.

### Sizes and graphics memory

Each side of an image is a multiple of `IMAGE_SIZE_STEP`. WebGPU tells a page nothing about a card's memory, so the page offers a standard and a detailed size. Each needs its graphics memory, held as `STANDARD_IMAGE_GRAPHICS_MEMORY_GB` and `DETAILED_IMAGE_GRAPHICS_MEMORY_GB`. Fitting a model onto a small card is [deferred](../../../deferred/image-studio/low-memory-mode/design.md).

### GPU failures

A lost device or a refused allocation releases the sessions, and the next generation creates them again. The reader sees `GPU_STOPPED_MESSAGE`.

## Key files

| File                                                               | Role                                                           |
| :----------------------------------------------------------------- | :------------------------------------------------------------- |
| `packages/image-diffusion/src/pipeline/generateImage.ts`           | the pipeline over the three sessions, with progress and cancel |
| `packages/image-diffusion/src/constants.ts`                        | the guidance scale, the token limit and the system prefix      |
| `apps/web/app/workers/imageStudio.ts`                              | the worker's entry                                             |
| `apps/web/app/services/imageStudio/worker/generate.ts`             | one generation, and the release after a GPU failure            |
| `apps/web/app/services/imageStudio/constants.ts`                   | the sizes, the step count, and the refusal and GPU messages    |
| `apps/web/app/composables/imageStudio/useImageStudioGeneration.ts` | the page's side of a generation, and the cancel on leaving     |

## Notes

- No test turns a prompt into a recognisable image, because CI has no graphics card. A change to the contract, the conversion or the runtime is checked by driving the page on a machine that has one.
- On a high-end desktop card a step at the model's native size takes about ten seconds, and a small image is made in about a quarter of a minute.

## Decisions

- **The visitor's GPU over a server.** The Cloudflare estate has no GPU we control, Workers AI runs only its own catalogue, and a visitor's own files would have to leave the device.
- **A package with the caller's session.** The pipeline builds its tensors from `onnxruntime-common` and the worker brings `onnxruntime-web`, so its pure parts are tested under Node with fake sessions. Transformers.js has no pipeline for this model.
- **The native WebGPU build (`onnxruntime-web/webgpu`), not JSEP.** The JSEP build cannot create the int8 denoiser's session, since its `MatMulNBits` takes narrower weights only, and the JSPI variant was no faster than the build whose wasm is already hosted.
- **Guidance on every step, not the first half.** Guidance on the first half of the steps alone left the 1024 px image washed out with its face soft. The model card recommends a scale of 4 to 5.5 at thirty steps, and the scale is 5.

## Sources

- [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) — the browsers its WebGPU backend lists.
- [Neta Lumina's model card](https://huggingface.co/neta-art/Neta-Lumina) — its recommended sampler, steps and CFG. The studio keeps the card's scheduler and guidance range and departs on the sampler and step count.
