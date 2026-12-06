import type { AppliedLora } from "#src/models/AppliedLora";
import type { LoraChange } from "#src/models/LoraChange";
import type { LoraSlotFill } from "#src/models/LoraSlotFill";

import { LORA_SLOT_RANK } from "#src/constants";
import { combineLoras } from "#src/lora/combineLoras";
import { getOrCreate } from "@esposter/shared";

// The matrices of every slot the LoRAs touch, each file's strength folded into them
export const fillLoraSlots = (loras: readonly AppliedLora[]): LoraSlotFill[] => {
  const slotChangesMap = new Map<string, LoraChange[]>();
  for (const lora of loras)
    for (const layer of lora.layers)
      getOrCreate(slotChangesMap, layer.slotName, () => []).push({
        down: layer.down,
        inputDimension: layer.inputDimension,
        outputDimension: layer.outputDimension,
        rank: layer.rank,
        scale: (lora.strength * layer.alpha) / layer.rank,
        up: layer.up,
      });

  return Array.from(slotChangesMap, ([slotName, changes]) => ({ ...combineLoras(changes, LORA_SLOT_RANK), slotName }));
};
