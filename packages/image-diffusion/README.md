# image-diffusion

[![Apache-2.0 licensed][badge-license]][url-license]
[![NPM version][badge-npm-version]][url-npm]
[![NPM downloads][badge-npm-downloads]][url-npm]
[![NPM Unpacked Size (with version)][badge-npm-unpacked-size]][url-npm]

The image pipeline for Image Studio: a DPM-Solver++ (2M) sampler over a flow-matching schedule, classifier-free guidance and the PNG settings chunk, over ONNX Runtime sessions the consumer brings.

Design notes live in [the specs](https://github.com/Esposter/Esposter/tree/main/openspec/specs).

## Table of Contents

- 🚀 [Getting Started](#getting-started)
- 📦 [Key Exports](#key-exports)
- ⚖️ [License](#license)

---

## <a name="getting-started">🚀 Getting Started</a>

```bash
pnpm i image-diffusion
```

Peer requirement: `onnxruntime-common`, the same version the consumer's ONNX Runtime session comes from.

## <a name="key-exports">📦 Key Exports</a>

| Export                     | What it does                                                                                                                          |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| `generateImage`            | Runs the text encoder, the guided denoiser per step and the decoder over the consumer's four sessions, and the encoder for a picture. |
| `getLinearQuadraticSigmas` | The noise levels of ComfyUI's linear_quadratic schedule, which the anime model is run with.                                           |
| `stepDpmSolverPlusPlus2m`  | One DPM-Solver++ (2M) step on the flow, correcting each step with the one before.                                                     |
| `createSeededNoise`        | Standard normal noise from a seed, so the same seed draws the same latent on the same device.                                         |
| `writePngParameters`       | Writes text settings into a PNG as `iTXt` chunks straight after its IHDR.                                                             |

## <a name="license">⚖️ License</a>

Licensed under [Apache-2.0][url-license].

[badge-license]: https://img.shields.io/github/license/Esposter/Esposter.svg?color=blue
[url-license]: https://github.com/Esposter/Esposter/blob/main/LICENSE
[badge-npm-version]: https://img.shields.io/npm/v/image-diffusion/latest?color=brightgreen
[url-npm]: https://www.npmjs.com/package/image-diffusion/v/latest
[badge-npm-unpacked-size]: https://img.shields.io/npm/unpacked-size/image-diffusion/latest?label=npm
[badge-npm-downloads]: https://img.shields.io/npm/dm/image-diffusion.svg
