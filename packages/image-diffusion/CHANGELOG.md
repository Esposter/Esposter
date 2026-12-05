# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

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
