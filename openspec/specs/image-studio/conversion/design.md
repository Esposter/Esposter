# Image Studio conversion

The converter turns the official release of the model into the build the page downloads. It exports the three graphs to ONNX, quantizes two of them, measures each build against the PyTorch reference, and stages the one it names into the git-ignored folder that gets published.

## How it works

```mermaid
flowchart TD
  release["Official release snapshot"] --> licence{"Permitted licence and<br/>every required file present?"}
  licence -->|no| stop["Stops before any weight is read"]
  licence -->|yes| export["Export to ONNX, each weight under the object cap"]
  export --> quantize["Quantize the denoiser and text encoder to int4 and int8"]
  quantize --> measure{"A build under the bar<br/>against the reference?"}
  measure -->|no| keep["Exports kept to resume from"]
  measure -->|yes| stage["Stage the smaller build with its licence and notice"]
  stage --> clean["Delete the exports and builds"]
```

`pnpm -C scripts image-studio convert` reads the official release, checks that the licence it declares is Apache-2.0 or MIT and that each component is there, and exports the denoiser, the text encoder, the decoder and the encoder to ONNX. It quantizes the denoiser and the text encoder to int4 and to int8, and measures each against the PyTorch reference on fixed prompts and seeds. It then names the smaller build under `MAX_RELATIVE_DIFFERENCE`, stages it with its licence and notice into the folder that is published, and deletes its exports and builds. A run that stops or names none keeps them, to resume from.

The export is Python run by `uv`, each entry script pinning its dependencies inline, so the repository keeps no Python environment.

### What the export changed

- **Object size.** Weights are written as data files under the hosted object cap. The quantizer splits a weight whose quantized form is over the cap along its output channels, and the text encoder's vocabulary table is held in row chunks.
- **Real arithmetic for the rotary embedding.** ONNX has no complex tensors, so the denoiser takes each position's cosine and sine tables and rotates the query and key with them.
- **Linear layers.** The quantizer reads each linear layer through its Gemm, bias included, and each becomes a MatMulNBits.
- **Dynamic shapes.** The denoiser's height, width and prompt length are dynamic, so one graph takes any prompt length and any image size a multiple of the step.

### Publishing

`hosted-assets publish image-studio` takes the git-ignored folder as it is. A file the folder lacks leaves the lock, so a machine that did not stage both the model and the runtime restores it with `hosted-assets pull image-studio --all` first.

## Key files

| File                                                              | Role                                                   |
| :---------------------------------------------------------------- | :----------------------------------------------------- |
| `scripts/src/services/imageStudio/commands/imageStudioCommand.ts` | the tool that runs the conversion and the staging      |
| `scripts/src/services/imageStudio/convertImageStudioModel.ts`     | export, quantize, measure, stage a build and clean up  |
| `scripts/src/services/imageStudio/checkSnapshotLicence.ts`        | the licence and the required files, checked first      |
| `scripts/src/services/imageStudio/quantizeConvertBuild.ts`        | quantizes under the object cap                         |
| `scripts/src/services/imageStudio/constants.ts`                   | the difference bar, the cap and the permitted licences |
| `apps/web/shared/generated/hostedAssets/imageStudioLock.json`     | the committed lock the publish writes                  |

## Notes

- A model update that changes every weight file costs every returning visitor the whole download again, so a converter change ships only when it improves the images or their speed.

## Decisions

- **The encoder stays fp32, as the decoder does.** Measured against PyTorch in fp32, the encoder differs by 2.5e-5 and its round trip through the decoder by 4.7e-4, both far under the bar. Quantizing it to int8 was not measured, and would save roughly 100 MiB of the download.
- **int8 over int4.** The int4 build measured over the bar on its denoiser and its text encoder, so the published build is int8, whose largest difference is under it.

## Sources

- [Lumina-Image 2.0](https://huggingface.co/Alpha-VLLM/Lumina-Image-2.0) — the base model: the Lumina2 denoiser the export writes out, and its Gemma 2 text encoder.
