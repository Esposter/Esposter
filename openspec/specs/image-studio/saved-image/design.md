# Image Studio saved image

The finished image is encoded once as a PNG with its settings written into it as text chunks. The canvas previews that PNG and Save PNG downloads it as `image-studio.png`, so the preview and the saved file are the same bytes.

## How it works

```mermaid
flowchart LR
  pixels["Decoded pixels"] --> encode["Encode as PNG"]
  settings["Prompt, negative prompt, seed, size, steps, model, sampler, guidance"] --> chunks["One iTXt chunk per setting"]
  lock["Hash of the lock that names the model's files"] --> chunks
  encode --> png["One PNG"]
  chunks --> png
  png --> preview["Preview on the canvas"]
  png --> save["Save PNG downloads it"]
```

The keywords are `prompt`, `negativePrompt`, `seed`, `size`, `steps`, `model`, `sampler`, `guidance` and `lockVersion`, the last holding the hash. An image that started from a picture also carries `picture`, which reads `strength` and its value, such as `strength 0.60`. The picture itself is not in the file.

## Key files

| File                                                               | Role                                                |
| :----------------------------------------------------------------- | :-------------------------------------------------- |
| `packages/image-diffusion/src/png/writePngParameters.ts`           | writes the settings into the PNG                    |
| `packages/image-diffusion/src/png/createTextChunk.ts`              | one `iTXt` chunk per setting                        |
| `apps/web/app/services/imageStudio/encodeImageStudioPng.ts`        | encodes the generated pixels as a PNG               |
| `apps/web/app/composables/imageStudio/useImageStudioGeneration.ts` | encodes the finished image once, and saves the file |
| `apps/web/app/components/ImageStudio/Canvas.vue`                   | the Save PNG button on the image                    |

## Notes

- A PNG's record reproduces its image only with the code that wrote it. The record names the sampler and the guidance scale, but not the noise schedule or the steps guidance applies to, so a later change to either is not recoverable from the file alone. The lock's hash names the build, and the code at that build's commit is what reproduces the image.
- The hash names the build, so a saved image still says which files made it after the lock moves on. The model's name alone would not, since it stays the same across builds.

## Decisions

- **`iTXt` over "tEXt".** A "tEXt" chunk holds only Latin-1, so a Japanese prompt would be lost. An `iTXt` chunk carries UTF-8, so a prompt in any script survives.
- **Images for the session only.** A stored gallery is a second feature with its own quota and deletion, and a saved PNG keeps what the visitor wants.
