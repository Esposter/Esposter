# Image Studio anime model

## Routes, for the owner to pick

- **An anime model a public page may serve.** Neta Lumina is listed under Apache-2.0, trained on millions of anime pictures, and reads both tags and plain sentences. Not yet checked: its licence on its own card, its text encoder's own terms, and whether it runs in a browser at a bearable speed, since it is not distilled to a few steps as the current model is.
- **Anima, for the owner alone.** The model the studio wants, with a browser build already proven, run where no third party uses it. The licence excludes the public page, so this route gives up the page's visitors.
- **Anima, with its maker's permission** for a free public page. Nothing else changes, and nothing can be built until an answer comes. Being free is not enough by itself: the licence's definition of a non-commercial purpose leaves out any use in direct interaction with third-party end users. The request goes to the licensing address on [Anima's model card](https://huggingface.co/circlestone-labs/Anima), and NVIDIA's open model terms the card also names are read with it.

The first route is checked before it is chosen, since a licence or a speed can rule it out.

## Chosen route: Neta Lumina

Neta Lumina replaces Z-Image Turbo. It is a fine-tune of [Lumina-Image 2.0](https://huggingface.co/Alpha-VLLM/Lumina-Image-2.0) for anime pictures, by [neta-art](https://huggingface.co/neta-art/Neta-Lumina). Each licence is read from its own page:

- **Denoiser.** The model card declares `license: apache-2.0`, and the converter reads that front matter and refuses any licence but Apache-2.0 or MIT (`checkSnapshotLicence`).
- **Autoencoder.** The VAE is FLUX.1-schnell's `ae.safetensors`, under its [Apache-2.0 licence](https://huggingface.co/black-forest-labs/FLUX.1-schnell). The file Neta Lumina publishes is byte-identical to it. FLUX.1-dev is not used.
- **Text encoder.** Gemma 2 2B, under the [Gemma Terms of Use](https://gemma.ai/resources/terms/) and the [Gemma Prohibited Use Policy](https://gemma.ai/resources/prohibited-use/). Both are copied whole into the notices, as Google's Markdown sources, and the setup card names both on Download, with links to both.

## Measurements

Each graph against its PyTorch module, as the largest relative difference at the reference size. The bar is 0.03, and the selected build is the smallest one under it.

| Graph                                |   fp32 |                  int8, selected | int4, over the bar |
| :----------------------------------- | -----: | ------------------------------: | -----------------: |
| Decoder (FLUX.1-schnell autoencoder) | 1.4e-6 | 1.4e-6 (sharded, not quantized) |             1.4e-6 |
| Denoiser (Lumina2 NextDiT)           | 8.4e-7 |                          9.2e-3 |              0.161 |
| Text encoder (Gemma 2 2B)            | 5.5e-7 |                          7.0e-3 |              0.134 |

The browser gate ran the int8 build in Chrome's WebGPU, one page load per row, with the pipeline's guidance on the first half of the steps and seed 1. Load is the page's own, and seconds are per image after the first:

| Size    | Steps | Load | Seconds per image |
| :------ | ----: | ---: | ----------------: |
| 512 px  |    10 | 23 s |              10 s |
| 512 px  |    20 | 21 s |              22 s |
| 512 px  |    30 | 25 s |              31 s |
| 1024 px |    20 | 45 s |             107 s |

The model files the page downloads come to 6.09 GiB in 486 objects, the hosted lock's count and bytes, against 11.10 GiB in 799 objects for the Z-Image Turbo lock this one replaced.

The same run measured the browser's memory, one fresh page load per size, on Chrome's WebGPU with an AMD RX 7900 XT (20 GiB of video memory) in a machine with 32 GiB of RAM. Load runs from the page's mount to the studio's Create button, and generation at 20 steps is the run's 17.6 s at 512 px and 103.4 s at 1024 px. Working set is summed over the browser's processes, GPU is their dedicated video memory, and the card column is the whole card's dedicated use, which was 2.05 GiB before the browser started. Each figure is the peak of samples taken about every four seconds, so a load's three or four samples are lower bounds:

| Size    | Stage              | Working set | GPU, browser |     Card | Lowest free RAM |
| :------ | :----------------- | ----------: | -----------: | -------: | --------------: |
| 512 px  | load               |     8.6 GiB |      5.1 GiB |  8.6 GiB |         7.8 GiB |
| 512 px  | generate, 20 steps |     7.6 GiB |      7.3 GiB |  9.4 GiB |        11.9 GiB |
| 1024 px | load               |     7.8 GiB |     12.8 GiB | 14.9 GiB |         8.7 GiB |
| 1024 px | generate, 20 steps |    18.1 GiB |     17.8 GiB | 19.5 GiB |         3.2 GiB |

The 1024 px generation takes the card to within half a gibibyte of its 20 GiB and leaves 3.2 GiB of system RAM free, so that size is the one that presses on a 32 GiB machine. The replaced build's memory was not measured, so this table has no comparison column.

**The decoder holds the 1024 px peak.** Sampled once a second on the card's dedicated memory, which counts every process on it (1.9 GiB at idle), with the default settings of thirty steps and guidance on every step: loading the three sessions peaks at 8.25 GiB, the denoising steps at 18.11 GiB, and the decode at 19.68 GiB, the decoder's single pass over the whole latent. The overall peak is the decode's.

**The tiled decode was built and refuted.** It follows diffusers' tiled VAE decode: 64-position latent tiles, a quarter overlap, and a linear blend across each seam. The hosted decoder's latent axes are dynamic, so tiling needs no new conversion.

Its output does not match the untiled decode of the same 1024 px latent, on ONNX Runtime's CPU backend, within any bound the page could use: 96.6% of pixels differ, the largest difference is 136 of 255 levels, the mean is 2.74 levels and the PSNR is 34.5 dB. The amplified difference has no straight line at the 384 or 768 px seams. It is a texture across the whole image, which points at the decoder's per-tile normalisation and per-tile attention rather than at the blend.

On the card, the tiled decode held its window to 11.63 GiB, but the overall peak did not fall. In the valid tiled run the denoising steps read 19.67 GiB and the decode 11.63 GiB; in the untiled run the denoising steps read 18.11 GiB and the decode 19.68 GiB. The overall peak is the larger stage in each run, so 19.67 GiB against 19.68 GiB is no lower. Set against the memory table's 19.5 GiB, which was sampled every four seconds at 20 steps, 19.67 GiB is no lower either. An earlier tiled run without the negative prompt read 16.82 GiB for denoising, but its image was not comparable and its figure is not used.

The tiled and untiled 1024 px images at one seed differ on 92% of pixels, by a mean of 1.6 levels, a maximum of 61 and a PSNR of 40.6 dB, and look the same in the eye.

Since the overall peak did not fall, and the tiled image does not match the untiled one exactly (a PSNR of 40.6 dB, not a match a page could ship without a visible seam), the tiled decode is not landed and its code was reverted. The 1024 px peak stays the decoder's single pass over the whole latent.

Two comparisons at 512 px with the same seed decide the sampler and the guidance:

- **The sampler.** At 10 steps DPM-Solver++ (2M) washes the image out with artefacts, while Euler keeps the figure recognisable. At 20 steps DPM-Solver++ is clean and sharp and Euler is soft with a textured ground, so the sampler is kept.
- **The guidance.** Euler over 20 steps took 28.6 s with guidance on every step and 21.6 s with it on the first half, so limited-interval guidance saves about a quarter of the time. At the same seed full guidance changed the composition, but the studio applies it on every step anyway, since stopping it at the half left a 1024 px image washed out with a soft face.

The steps setting reaches 30; its default is the generation design's.

**Against the model card.** The [card](https://huggingface.co/neta-art/Neta-Lumina) recommends `res_multistep` or `euler_ancestral` at 30 steps, with the `linear_quadratic` scheduler and a CFG of 4 to 5.5. The studio keeps the scheduler, and its guidance is 5 on every step, inside that range. It departs on the sampler: DPM-Solver++ (2M) by default, where the card recommends `res_multistep` or `euler_ancestral`. Measured: DPM-Solver++ (2M) and Euler at 10 and 20 steps, where the design does not record which Euler variant; Euler at 20 steps with guidance on every step and on the first half; DPM-Solver++ (2M)'s time per image at 10, 20 and 30 steps; and `res_multistep` against DPM-Solver++ (2M) at 1024 px, 30 steps and guidance 5, over two prompts and two seeds, where `res_multistep` was at least as good in three pairs and softer in the fourth, so DPM-Solver++ (2M) stays (the generation design). Not measured: `euler_ancestral` at any step count, and any guidance scale other than the 5 that the 30-step comparison ran at.

## Rejected

- **Searching for references when an image is asked for.** The pipeline takes no picture as input, so what a search finds cannot reach the model, and rewriting jargon into plain words does not teach it a character.
- **Serving Anima on the public page anyway.** Its licence names that use as not allowed.

## Sources

- [Anima's licence](https://huggingface.co/circlestone-labs/Anima/blob/main/LICENSE.md), read for the deferred page.
- [Neta Lumina's model card](https://huggingface.co/neta-art/Neta-Lumina), read for its recommended sampler, steps and CFG, and its licence.
- The reference workflow's negative node, the ComfyUI graph the app's negative prompt and system prefix are copied from. Its JSON is not in the repository, and its negative node reads "generate images" where its positive node reads "generate anime images".
