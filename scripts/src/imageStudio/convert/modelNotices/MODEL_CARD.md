---
license: other
license_name: apache-2.0-and-gemma-terms
license_link: https://huggingface.co/Esposter/image-studio/blob/main/README.md#licences
base_model:
  - neta-art/Neta-Lumina
tags:
  - onnx
  - webgpu
  - text-to-image
  - onnxruntime-web
---

# Esposter Image Studio

The files [Esposter](https://esposter.com)'s Image Studio loads in the browser, so a page can generate an image on its own graphics card. They are a derived build of [Neta Lumina](https://huggingface.co/neta-art/Neta-Lumina), not the original model: use the original repository for the checkpoints.

## What is here

Every file sits under `image-studio/` and is named by the SHA-256 of its bytes, so a name never changes what it serves. The page learns which names make up the current build from its lock file, `imageStudioLock.json` in the [Esposter repository](https://github.com/Esposter/Esposter). The files are:

- **The denoiser**, Neta Lumina v1.0, converted to ONNX and quantized to int8, split into chunks of at most 16 MiB.
- **The text encoder**, Gemma 2 2B with its tokenizer, converted to ONNX and quantized.
- **The autoencoder**, the one in FLUX.1-schnell, converted to ONNX.
- **The ONNX Runtime Web WebGPU runtime's wasm**, in parts.
- **The licences and notices** below, as files of the same set.

## Licences

The denoiser is Neta Lumina, released under the Apache License 2.0, and the autoencoder is FLUX.1-schnell's, also Apache-2.0. Both are converted to ONNX and the denoiser is quantized, so they are modified versions of the released weights. The Apache licence text and the notice that lists those changes are in the set.

The text encoder is Gemma 2 2B, modified, converted to ONNX and quantized. It is not under the Apache licence: it is covered by the [Gemma Terms of Use](https://gemma.ai/resources/terms) and the [Gemma Prohibited Use Policy](https://gemma.ai/resources/prohibited-use), which apply to every use of it and to any copy made of it. Both documents are in the set, unaltered.

Downloading the text encoder accepts those terms.
