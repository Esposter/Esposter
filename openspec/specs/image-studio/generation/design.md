# Image Studio generation

A prompt becomes an image in a worker, one denoising step at a time. Each image takes the seed, size and steps its settings hold, the step count defaulting to `DEFAULT_GENERATION_STEP_COUNT`.

## How it works

```mermaid
flowchart TD
  prompt["Prompt, negative prompt, seed, size, steps"] --> encode["Text encoder on the prompt, then the negative prompt"]
  encode --> start["Starting latent: seed noise, or the picture's latent mixed with it at the strength"]
  start --> step["One denoising step: the denoiser for the prompt, then for the negative prompt"]
  step --> cancel{"Cancelled?"}
  cancel -->|yes| stopped["Stops, the last image stays"]
  cancel -->|no| more{"Steps left?"}
  more -->|yes| step
  more -->|no| decode["Decoder: latent to pixels"]
  decode --> image["Shown, and saved as PNG with its settings"]
  step -->|the GPU fails| release["Sessions released<br/>the message says to try again with a smaller size or fewer steps"]
```

### Sessions

The worker creates one ONNX Runtime Web session each for the text encoder, the denoiser, the encoder and the decoder, with each graph's weights loaded as external data. `image-diffusion` drives them. It draws the starting noise from the seed, so a seed reproduces an image on the same device, and it runs a DPM-Solver++ (2M) sampler over ComfyUI's linear_quadratic noise levels.

The model card's first sampler, ComfyUI's `res_multistep`, was measured against DPM-Solver++ (2M) at 1024 px, thirty steps and a guidance of 5, over two prompts and two seeds. It was at least as good in three pairs and softer in the face of the fourth, so the rule for replacing the sampler (at least as good in every pair) was not met and DPM-Solver++ (2M) stays.

The sessions speak one contract, which the conversion matches, its tensor names being `SessionTensor`'s:

- the text encoder takes the prompt's tokens and their mask and returns the prompt's embeddings;
- the denoiser takes the latent, the time (one minus the step's sigma) and the embeddings, and returns the velocity, which is the reference transformer's output with its sign flipped;
- the encoder takes a picture's image in [-1, 1] and returns its latent, the mean of the autoencoder's latent distribution scaled and shifted into the sampler's latent space, so it is the inverse of the decoder's scaling and shift;
- the decoder takes the final latent and returns the image in [-1, 1], its graph holding the VAE's scaling and shift.

### Starting from a picture

A picture starts the image from its own latent, noised to a level the visitor chooses. The worker cuts the picture to its centre square and draws it at the image's size on the device, over white where it is transparent, and the encoder runs once on it. The strength is that noise level. The steps start at the first step of the schedule whose noise level is at or under it, and the steps before it are skipped. The starting latent is the picture's latent at one minus that level, mixed with the seed's noise at the level, which is the flow the sampler steps along. A strength of one starts from pure noise, which is the text-to-image path, so the encoder does not run for it. At any other strength at least one step always runs.

At the default thirty steps the strengths start where the table says, and the picture keeps one minus the noise level of its latent:

| Strength | Starting step | Noise level | Steps run |
| :------- | ------------: | ----------: | --------: |
| 0.2      |            29 |        0.12 |         1 |
| 0.3      |            28 |        0.24 |         2 |
| 0.5      |            26 |        0.45 |         4 |
| 0.6      |            25 |        0.54 |         5 |
| 0.8      |            22 |        0.76 |         8 |
| 1        |             0 |        1.00 |        30 |

### Prompts

Each prompt, and the negative prompt, takes the reference workflow's system prefix before it is tokenized, and the text encoder runs on each. A prompt past `MAX_PROMPT_TOKENS` is refused before any encoder runs. The tokenizer is the caller's, since the package does not carry Gemma's. The default negative prompt also names `signature, watermark, artist name, text`: without them the model drew an artist's signature in the corner of an image at one seed, and with them that corner is clear while the other seed's image is no worse.

### Guidance

Classifier-free guidance at `GUIDANCE_SCALE` applies to every step, so each step calls the denoiser twice. The reason for applying it to every step is in Decisions.

### Cancelling and one run at a time

After each step, and once more after the last step and after decoding, the pipeline reads the cancel signal. Leaving the page raises it. The worker runs one load or generation at a time, so a page opened again waits its turn rather than releasing sessions in use.

### A chosen picture's orientation

The worker decodes the picture with `createImageBitmap`'s default orientation, which follows the file's EXIF orientation as the page's own image element does, so a photo turned by its metadata is drawn upright. Checked in Chrome 159 with a JPEG carrying orientation 6 and a red band at its upright top: both read 300 by 400 with the band on top.

### Sizes and graphics memory

Each side of an image is a multiple of `IMAGE_SIZE_STEP`. WebGPU tells a page nothing about a card's memory, so the page offers a standard and a detailed size. Each needs its graphics memory, held as `STANDARD_IMAGE_GRAPHICS_MEMORY_GB` and `DETAILED_IMAGE_GRAPHICS_MEMORY_GB`. Fitting a model onto a small card is [deferred](../../../deferred/image-studio/low-memory-mode/design.md).

The encoder is downloaded and held with the model, so every visitor's load and resident memory include it. Measured on an AMD Radeon RX 7900 XT, a 20 GiB card, in Chrome 158, from the card's dedicated memory sampled about once a second: with the browser open and no model the card reads 1.99 GiB; the four sessions' load peaks at 8.47 GiB; and the model held with no generation reads 8.45 GiB, so a visitor who never chooses a picture holds about 6.5 GiB above idle. Against the 8.25 GiB load peak measured without the encoder over 1.9 GiB at idle, the difference is 0.13 GiB, matching the encoder's build size. The card budget a Detailed image is set against is `DETAILED_IMAGE_GRAPHICS_MEMORY_GB`, 20 GiB.

With the encoder held, a Detailed 1024 px image started from a picture at the default strength was measured on the same card in Chrome 159.0.8154.58, from the card's dedicated memory sampled about every 1.7 seconds. The browser open with no model reads 2.85 GiB; the four sessions' load peaks at 8.91 GiB; the five denoising steps the default strength runs, of thirty scheduled, peak at 19.45 GiB; and the decoder's single pass peaks at 19.59 GiB, which is the run's peak. The encoder's run lasts under the sampling interval, so its own peak is not separated. The decode peak is within the 20 GiB budget, so the encoder stays with the model, and the lazy load is [rejected](../../../rejected/image-studio/lazy-encoder/design.md).

### GPU failures

A lost device or a refused allocation releases the sessions, and the next generation creates them again. The reader sees `GPU_STOPPED_MESSAGE`.

## Key files

| File                                                               | Role                                                                 |
| :----------------------------------------------------------------- | :------------------------------------------------------------------- |
| `packages/image-diffusion/src/pipeline/generateImage.ts`           | the pipeline over the four sessions, with progress and cancel        |
| `packages/image-diffusion/src/sampler/getStartingStep.ts`          | the first step whose noise level is at or under the strength         |
| `packages/image-diffusion/src/pipeline/mixPictureWithNoise.ts`     | the starting latent: the picture's latent mixed with the noise       |
| `packages/image-diffusion/src/pipeline/toEncoderInput.ts`          | the picture's RGBA pixels as the encoder's values in [-1, 1]         |
| `packages/image-diffusion/src/constants.ts`                        | the guidance scale, the token limit and the system prefix            |
| `apps/web/app/workers/imageStudio.ts`                              | the worker's entry                                                   |
| `apps/web/app/services/imageStudio/worker/generate.ts`             | one generation, and the release after a GPU failure                  |
| `apps/web/app/services/imageStudio/constants.ts`                   | the sizes, the step count, and the refusal and GPU messages          |
| `apps/web/app/composables/imageStudio/useImageStudioGeneration.ts` | the page's side of a generation, and the cancel on leaving           |
| `apps/web/app/services/imageStudio/toPicturePixels.ts`             | the picture's centre square drawn at the image's size, in the worker |
| `apps/web/app/store/imageStudioPicture.ts`                         | the picture file held for the session, never saved or sent           |

## Notes

- No test turns a prompt into a recognisable image, because CI has no graphics card. A change to the contract, the conversion or the runtime is checked by driving the page on a machine that has one.
- At thirty steps a 512 px image takes about half a minute and a 1024 px image under four minutes, on a high-end desktop card in Chrome. A picture that starts at a later step runs fewer steps, so it takes less time.

## Decisions

- **The visitor's GPU over a server.** The Cloudflare estate has no GPU we control, Workers AI runs only its own catalogue, and a visitor's own files would have to leave the device.
- **A package with the caller's session.** The pipeline builds its tensors from `onnxruntime-common` and the worker brings `onnxruntime-web`, so its pure parts are tested under Node with fake sessions. Transformers.js has no pipeline for this model.
- **The native WebGPU build (`onnxruntime-web/webgpu`), not JSEP.** The JSEP build cannot create the int8 denoiser's session, since its `MatMulNBits` takes narrower weights only, and the JSPI variant was no faster than the build whose wasm is already hosted.
- **Strength is a noise level, not a step count.** ComfyUI's denoise setting counts steps, but the linear_quadratic schedule holds the noise near one through its first half, so at thirty steps that half sits between 1.00 and 0.975. A step count would make every strength above one half almost the same image, since the picture would keep under 3% of its latent. The strength is the schedule's noise level instead, so a value means the same share of the picture at any step count.
- **A picture is encoded through its latent mean, not a sample.** One picture then makes one image at one seed, as a seed already does for noise.
- **Guidance on every step, not the first half.** Guidance on the first half of the steps alone left the 1024 px image washed out with its face soft. The model card recommends a scale of 4 to 5.5 at thirty steps, and the scale is 5.

## Sources

- [onnxruntime-web](https://www.npmjs.com/package/onnxruntime-web) — the browsers its WebGPU backend lists.
- [Neta Lumina's model card](https://huggingface.co/neta-art/Neta-Lumina) — its recommended sampler, steps and CFG. The studio keeps the card's scheduler and guidance range and departs on the sampler and step count.
