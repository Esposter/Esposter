import type { LoraSlot, LoraSlotFill } from "image-diffusion";

import { getLoraFeedNames } from "#src/services/imageStudio/getLoraFeedNames";
import { LORA_SLOT_RANK } from "image-diffusion";
import { Tensor } from "onnxruntime-web/webgpu";

// Every slot's fill as the denoiser's feeds, each matrix at the slot's dimensions and at the rank every slot
// Is exported.
export const createLoraFeeds = (fills: readonly LoraSlotFill[], slots: readonly LoraSlot[]): Record<string, Tensor> => {
  const feeds: Record<string, Tensor> = {};
  for (const fill of fills) {
    const slot = slots.find(({ slotName }) => slotName === fill.slotName);
    if (!slot) continue;

    const names = getLoraFeedNames(fill.slotName);
    feeds[names.down] = new Tensor("float32", fill.down, [LORA_SLOT_RANK, slot.inputDimension]);
    feeds[names.up] = new Tensor("float32", fill.up, [slot.outputDimension, LORA_SLOT_RANK]);
    feeds[names.scale] = new Tensor("float32", [fill.scale], [1]);
  }
  return feeds;
};
