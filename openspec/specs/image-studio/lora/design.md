# Image Studio LoRA

A `.safetensors` file the visitor adds restyles the next image, read and applied on the device.

## How it works

The converter exports the denoiser with an empty low-rank slot beside each attention projection and feed-forward layer, `LORA_SLOT_RANK` wide. A slot is named by its module path, and is three graph inputs, its two matrices and a scale, named by `getLoraFeedNames`. The scale is always fed as one, each file's strength being folded into its matrices. The graph has no default for any of them, so a slot no file fills is fed zeros. The base weights never change, so adding a LoRA exports and quantizes nothing.

```mermaid
flowchart TD
  file["Added file<br/>kohya or diffusion_model keys"] --> map{"Any layer<br/>fits a slot?"}
  map -->|no| refuse["Refused, naming why"]
  map -->|yes| keep["Layers kept, other keys listed as skipped"]
  keep --> fits{"Each slot: files' ranks<br/>sum to within its rank?"}
  fits -->|yes| stack["Side by side, each at its scale<br/>the sum exactly"]
  fits -->|no| truncate["Truncate each sum to its slot's rank<br/>split across helper workers"]
  stack --> cache["Uploaded to the card, kept until<br/>a file or a strength changes"]
  truncate --> cache
```

A layer whose own rank is over `LORA_MAX_RANK` is skipped rather than truncated, because the truncation's cost grows with the cube of the rank. Several files that each stay under it can still sum past the slot's rank on one slot, and that sum loses its smallest components, which the panel says.

Placing files side by side takes a fraction of a second. Truncating takes seconds even across helpers, and the image worker only waits on them, so a cancel is read at once and ends them. The feeds are uploaded to the card once and reused until a file or a strength changes, because the denoiser takes them at every step.

## Key files

| File                                                           | Role                                                                           |
| :------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| `packages/image-diffusion/src/lora/mapLoraKeys.ts`             | maps a file's keys to slots and lists the rest                                 |
| `packages/image-diffusion/src/lora/fillLoraSlots.ts`           | each slot's changes gathered from every file                                   |
| `packages/image-diffusion/src/lora/combineLoras.ts`            | one slot's changes placed side by side, truncated only where they do not fit   |
| `packages/image-diffusion/src/safetensors/readSafetensors.ts`  | the file's tensors                                                             |
| `apps/web/app/services/imageStudio/imageStudioLoraSlots.ts`    | the published build's slots, written by `pnpm -C scripts image-studio convert` |
| `apps/web/app/services/imageStudio/worker/readLoraFeeds.ts`    | the feeds kept between generations                                             |
| `apps/web/app/services/imageStudio/worker/combineLoraSlots.ts` | the truncation split across helpers, and their end on a cancel                 |
| `apps/web/app/workers/imageStudioCombine.ts`                   | one helper's share of the slots                                                |
| `apps/web/app/services/imageStudio/worker/createLoraFeeds.ts`  | every slot's inputs as buffers on the card                                     |
| `apps/web/app/components/ImageStudio/LoraPanel.vue`            | the files, their strengths and what was skipped                                |

## Notes

- Published Z-Image LoRAs also train the modulation layers, which take no slot, so their keys are listed as skipped and the rest of the file applies.
- A style LoRA often needs its trigger phrase in the prompt; without it the change is faint at the default strength.

## Decisions

- **Slot graphs over merging into the weights.** Merging on the device would dequantize and requantize every weight for each change, and exporting a model per LoRA cannot take a file the visitor brings.
- **No bound on several files' summed rank.** A cap would refuse a stack the visitor wants, while its cost is one wait in the worker with the page still responding.
- **One path for one file and several.** Files that fit a slot are placed side by side with their strengths folded in, which is exact and costs a copy. Feeding a lone file's strength through the slot's scale input instead is a second path that saves nothing, since the feeds are rebuilt on a strength change either way.
- **Truncation is a factorisation of each side and a decomposition of the small core, split by slot across helper workers.** The method is exact and linear in the layer's size, and each slot is its own work, so half the machine's threads cut the wait several times over. Running it in the image worker, which was chosen first as less machinery, also left a cancel unread for the whole wait.
- **Helpers only where something truncates.** Starting them costs more than placing files side by side does.
- **Feeds live on the card.** A feed left in memory is copied to the card again at every step, which across the slots, empty ones included, was about an eighth of each generation.
