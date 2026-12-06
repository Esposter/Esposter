# Image Studio LoRA

A `.safetensors` file the visitor adds restyles the next image, read and applied on the device.

## How it works

The converter exports the denoiser with an empty low-rank slot beside each attention projection and feed-forward layer, `LORA_SLOT_RANK` wide. A slot is named by its module path, and is three graph inputs, its two matrices and a scale, named by `getLoraFeedNames`. The graph has no default for any of them, so a slot no file fills is fed zeros at a scale of zero. The base weights never change, so adding a LoRA exports and quantizes nothing.

```mermaid
flowchart TD
  file["Added file<br/>kohya or diffusion_model keys"] --> map{"Any layer<br/>fits a slot?"}
  map -->|no| refuse["Refused, naming why"]
  map -->|yes| keep["Layers kept, other keys listed as skipped"]
  keep --> one{"One file, rank<br/>within the slot's?"}
  one -->|yes| direct["Matrices fed as they are<br/>strength scales the file's own scale"]
  one -->|no| combine["Scale, sum, truncate to the slot's rank"]
  direct --> cache["Feeds kept until a file or a strength changes"]
  combine --> cache
```

A layer whose own rank is over `LORA_MAX_RANK` is skipped rather than truncated, because the truncation's cost grows with the cube of the rank. Several files that each stay under it can still sum past the slot's rank on one slot, and that sum loses its smallest components, which the panel says.

Combining takes a fraction of a second for one file and tens of seconds for two, so the worker keeps the last feeds and reuses them until a file or a strength changes.

## Key files

| File                                                          | Role                                                                           |
| :------------------------------------------------------------ | :----------------------------------------------------------------------------- |
| `packages/image-diffusion/src/lora/mapLoraKeys.ts`            | maps a file's keys to slots and lists the rest                                 |
| `packages/image-diffusion/src/lora/fillLoraSlots.ts`          | one file fed directly, several combined                                        |
| `packages/image-diffusion/src/safetensors/readSafetensors.ts` | the file's tensors                                                             |
| `apps/web/app/services/imageStudio/imageStudioLoraSlots.ts`   | the published build's slots, written by `pnpm -C scripts image-studio convert` |
| `apps/web/app/services/imageStudio/worker/readLoraFeeds.ts`   | the feeds kept between generations                                             |
| `apps/web/app/components/ImageStudio/LoraPanel.vue`           | the files, their strengths and what was skipped                                |

## Notes

- Published Z-Image LoRAs also train the modulation layers, which take no slot, so their keys are listed as skipped and the rest of the file applies.
- A style LoRA often needs its trigger phrase in the prompt; without it the change is faint at the default strength.

## Decisions

- **Slot graphs over merging into the weights.** Merging on the device would dequantize and requantize every weight for each change, and exporting a model per LoRA cannot take a file the visitor brings.
- **No bound on several files' summed rank.** A cap would refuse a stack the visitor wants, while its cost is one wait in the worker with the page still responding.
