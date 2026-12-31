# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.27.0](https://github.com/Esposter/Esposter/compare/v4.26.0...v4.27.0) (2026-12-31)

**Note:** Version bump only for package image-diffusion

# [4.26.0](https://github.com/Esposter/Esposter/compare/v4.25.0...v4.26.0) (2026-12-27)

**Note:** Version bump only for package image-diffusion

# [4.25.0](https://github.com/Esposter/Esposter/compare/v4.24.2...v4.25.0) (2026-12-26)

**Note:** Version bump only for package image-diffusion

## [4.24.2](https://github.com/Esposter/Esposter/compare/v4.24.1...v4.24.2) (2026-12-19)

**Note:** Version bump only for package image-diffusion

## [4.24.1](https://github.com/Esposter/Esposter/compare/v4.24.0...v4.24.1) (2026-12-17)

**Note:** Version bump only for package image-diffusion

# [4.24.0](https://github.com/Esposter/Esposter/compare/v4.23.0...v4.24.0) (2026-12-16)

**Note:** Version bump only for package image-diffusion

# [4.23.0](https://github.com/Esposter/Esposter/compare/v4.22.0...v4.23.0) (2026-12-14)

### Bug Fixes

* **image-diffusion:** a decoded image too short for its pixels is refused, not painted black ([26395c0](https://github.com/Esposter/Esposter/commit/26395c0e58d67173b4497730b5d9df0f9a0d6900))
* **image-diffusion:** a picture at a strength of one runs no encoder, since its start is the seed's noise ([9aabd8c](https://github.com/Esposter/Esposter/commit/9aabd8c0ce6fedcc5be8f498e0c9169563943861))
* **image-diffusion:** a short velocity or decoded image is a visible NaN again, not silent zeros ([229415d](https://github.com/Esposter/Esposter/commit/229415db9491468cfcadc9d0ac17620e240b8866))
* **image-diffusion:** sizes the model cannot make, a cancel during decoding and hostile LoRA files are all refused ([2e02303](https://github.com/Esposter/Esposter/commit/2e023033ee5a50513c718abb00778bd914445ae4))
* **image-diffusion:** the lint findings are fixed at their cause ([cb29b82](https://github.com/Esposter/Esposter/commit/cb29b82761abeb19c6af37fb34fafc7778a767ca))
* **image-diffusion:** the options' picture takes undefined, as the worker passes it when a generation has no picture ([20aba1a](https://github.com/Esposter/Esposter/commit/20aba1a978b6b977bd67e069affc9de19f9d779c))
* **image-diffusion:** the picture pipeline's test imports SessionTensor from the services folder it moved to ([0b2a003](https://github.com/Esposter/Esposter/commit/0b2a003be58cffd71eb7df1373a362963e23e522))
* **image-diffusion:** the pipeline's comments pass the lint rules, and the README names the sampler it exports ([bf70cd6](https://github.com/Esposter/Esposter/commit/bf70cd6aa3f9882fd0963314828b60c311c22728))
* **image-diffusion:** the start-step test's second comment line opens with a capital, as the comment rule requires ([0dd33dd](https://github.com/Esposter/Esposter/commit/0dd33dd919c693d22266bf4c26287d951b70faf7))
* **image-studio:** a picture is drawn at thirty steps with guidance on every step at scale 5, since guidance on the first half left a 1024 px face soft and the picture washed out ([f619c66](https://github.com/Esposter/Esposter/commit/f619c661e9223a6d1a481bd920dbf6800fdc7eac))
* **image-studio:** a prompt past the text encoder's limit is refused before any model runs, not cut short ([88d97f1](https://github.com/Esposter/Esposter/commit/88d97f15e92e654aeef1ab8d03df241747113ff0))
* **image-studio:** a prompt too long names which prompt it was, the negative prompt included ([8d9f303](https://github.com/Esposter/Esposter/commit/8d9f3031513dc0f21eddfd34b9595429dde5138f))
* **lint:** clear the Lint job's findings in the image-diffusion sampler and the hosted-asset publish ([e813941](https://github.com/Esposter/Esposter/commit/e813941064e534bdca07893028b7a096aef739e8))

### Features

* **image-diffusion:** a picture starts the sampler from its encoded latent, at the noise level the strength names ([e259bf6](https://github.com/Esposter/Esposter/commit/e259bf6ab59e508cdcfdf95130beaa57c7650706))
* **image-diffusion:** guidance on the first half of the steps, DPM-Solver++ 2M on the linear_quadratic schedule ([0b9b578](https://github.com/Esposter/Esposter/commit/0b9b578e5e0a29e41f8584b1d380718229d26fe4))
* **image-studio:** the studio is the output alone, its composer pinned beneath it, and every option in the panel ([b3f609c](https://github.com/Esposter/Esposter/commit/b3f609c6c1dad90f34421fd679e2d73fcb802f6a))

### Performance Improvements

* **image-diffusion:** LoRAs that fit a slot are placed side by side instead of decomposed ([97b153f](https://github.com/Esposter/Esposter/commit/97b153fc02cf207dfff50714fa5b8e56abdf549e))

# [4.22.0](https://github.com/Esposter/Esposter/compare/v4.21.0...v4.22.0) (2026-12-05)

**Note:** Version bump only for package image-diffusion

# [4.21.0](https://github.com/Esposter/Esposter/compare/v4.20.0...v4.21.0) (2026-12-03)

**Note:** Version bump only for package image-diffusion

# [4.20.0](https://github.com/Esposter/Esposter/compare/v4.19.0...v4.20.0) (2026-12-02)

### Bug Fixes

* **image-diffusion:** a LoRA layer over rank 128 is refused, so one file cannot hold the page ([56267ea](https://github.com/Esposter/Esposter/commit/56267ea0ac8cc08e22e1e91bceb0c3a534d986fa))
* **image-diffusion:** onnxruntime-common is a peer only, and the shared LoRA fixtures are typed for isolatedDeclarations ([dbd2aec](https://github.com/Esposter/Esposter/commit/dbd2aec45ddb82880f23036e4d49ea35b9b7fa8b))
* **image-diffusion:** the kohya fixture map carries its type for isolatedDeclarations as well as on its constructor ([b5b28e3](https://github.com/Esposter/Esposter/commit/b5b28e37925d671a69ec9623916e36d9eb59fcfb))
* **lint:** the comments oxlint flags are rewrapped at sentence starts within the print width ([eea8592](https://github.com/Esposter/Esposter/commit/eea85928d32b3cebff8a3b9ce20251dadcee2ac9))
* **openspec:** the LoRA rank-bound scenario is named by task 2.1 and by its test ([bafde40](https://github.com/Esposter/Esposter/commit/bafde40d3c167fd6f92e2fe9c20a6345d2a6e3d2))
* the review of the incoming queue commits — comments attach to their code, getRoomActorName has its own file, and the section regex and member path have one owner each ([1216c72](https://github.com/Esposter/Esposter/commit/1216c72abd0e8302af15f15837e5e6fd4ff57f28))

### Features

* **image-diffusion:** a LoRA maps onto the model's slots and combines within the slot's rank ([68689d7](https://github.com/Esposter/Esposter/commit/68689d7d49b115eacaf1990d8b7fdf1be862e883))
* **image-diffusion:** the package reads safetensors, samples a flow-matching schedule and writes PNG settings ([62a422d](https://github.com/Esposter/Esposter/commit/62a422dc1ba278bf7b001aed627ceb74431e6367))
* **lint:** sequential-loops/no-await-in-loop replaces the stock rule and reads a carried binding, a guarded exit and a retry try, so the directives for loops whose text shows their dependency are gone ([3a2f94f](https://github.com/Esposter/Esposter/commit/3a2f94f4eef8ecc4917239daf0f6b7259f1bb93b))

### Performance Improvements

* **image-diffusion:** decodeBfloat16 reuses one module-level DataView, so a bfloat16 tensor allocates nothing per value ([d4b3ae2](https://github.com/Esposter/Esposter/commit/d4b3ae2bb13f2f40b1c121e7ed435d3cea59f871))
