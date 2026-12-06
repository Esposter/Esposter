# image-diffusion

[![Apache-2.0 licensed][badge-license]][url-license]
[![NPM version][badge-npm-version]][url-npm]
[![NPM downloads][badge-npm-downloads]][url-npm]
[![NPM Unpacked Size (with version)][badge-npm-unpacked-size]][url-npm]

The image pipeline for Image Studio: a safetensors reader, LoRA slots combined per layer, a flow-matching sampler and the PNG settings chunk, over ONNX Runtime sessions the consumer brings.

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

| Export                  | What it does                                                                                     |
| :---------------------- | :----------------------------------------------------------------------------------------------- |
| `generateImage`         | Runs the text encoder, the denoiser per step and the decoder over the consumer's three sessions. |
| `getFlowMatchingSigmas` | The noise levels of a flow-matching schedule, shifted toward the noise end.                      |
| `createSeededNoise`     | Standard normal noise from a seed, so the same seed draws the same latent on the same device.    |
| `readSafetensors`       | Every tensor of a float32, float16 or bfloat16 safetensors file, its values read as float32.     |
| `writePngParameters`    | Writes text settings into a PNG as `iTXt` chunks straight after its IHDR.                        |

```ts
import { readSafetensors } from "image-diffusion";

// Reads a LoRA file the user picked, without sending its bytes anywhere
export const readLora = async (file: File): Promise<Map<string, { data: Float32Array; shape: number[] }>> =>
  readSafetensors(new Uint8Array(await file.arrayBuffer()));
```

## <a name="license">⚖️ License</a>

Licensed under [Apache-2.0][url-license].

[badge-license]: https://img.shields.io/github/license/Esposter/Esposter.svg?color=blue
[url-license]: https://github.com/Esposter/Esposter/blob/main/LICENSE
[badge-npm-version]: https://img.shields.io/npm/v/image-diffusion/latest?color=brightgreen
[url-npm]: https://www.npmjs.com/package/image-diffusion/v/latest
[badge-npm-unpacked-size]: https://img.shields.io/npm/unpacked-size/image-diffusion/latest?label=npm
[badge-npm-downloads]: https://img.shields.io/npm/dm/image-diffusion.svg
