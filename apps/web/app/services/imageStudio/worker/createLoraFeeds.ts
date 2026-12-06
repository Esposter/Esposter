import type { LoraSlot, LoraSlotFill } from "image-diffusion";

import { getLoraFeedNames } from "#src/services/imageStudio/worker/getLoraFeedNames";
import { getOrCreate } from "@esposter/shared";
import { LORA_SLOT_RANK } from "image-diffusion";
import { Tensor } from "onnxruntime-web/webgpu";

// Every slot of the denoiser as its feeds, each matrix at the slot's dimensions and at the rank every slot is exported.
// The graph requires the inputs of every slot, so one no LoRA fills is fed zeros. Its scale input is always one, each
// File's strength being in its matrices. Slots of one size share their zeros, since the runtime copies a feed and never
// Writes it
export const createLoraFeeds = (fills: readonly LoraSlotFill[], slots: readonly LoraSlot[]): Record<string, Tensor> => {
  const slotNameFillMap = new Map(fills.map((fill) => [fill.slotName, fill]));
  const lengthZerosMap = new Map<number, Float32Array>();
  const getZeros = (length: number) => getOrCreate(lengthZerosMap, length, () => new Float32Array(length));
  const feeds: Record<string, Tensor> = {};
  for (const { inputDimension, outputDimension, slotName } of slots) {
    const fill = slotNameFillMap.get(slotName);
    const names = getLoraFeedNames(slotName);
    const down = fill?.down ?? getZeros(LORA_SLOT_RANK * inputDimension);
    const up = fill?.up ?? getZeros(outputDimension * LORA_SLOT_RANK);
    feeds[names.down] = new Tensor("float32", down, [LORA_SLOT_RANK, inputDimension]);
    feeds[names.up] = new Tensor("float32", up, [outputDimension, LORA_SLOT_RANK]);
    feeds[names.scale] = new Tensor("float32", [1], [1]);
  }
  return feeds;
};
