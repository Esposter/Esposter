import type { LoraSlot, LoraSlotFill } from "image-diffusion";

import { LORA_SLOT_RANK } from "image-diffusion";
import { Tensor } from "onnxruntime-web/webgpu";

// The denoiser inputs one slot's LoRA is fed under, named by the slot. The converter names the graph's inputs the
// Same way, so a slot's matrices and scale reach the graph under its own names
const getLoraFeedNames = (slotName: string) => ({
  down: `lora.${slotName}.down`,
  scale: `lora.${slotName}.scale`,
  up: `lora.${slotName}.up`,
});

// Every slot's fill as the denoiser's feeds, each matrix at the slot's dimensions and the rank every slot is exported
// At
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
