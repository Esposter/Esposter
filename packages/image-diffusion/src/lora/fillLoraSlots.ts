import type { AppliedLora } from "#src/models/AppliedLora";
import type { LoraChange } from "#src/models/LoraChange";
import type { LoraSlotFill } from "#src/models/LoraSlotFill";

import { LORA_SLOT_RANK } from "#src/constants";
import { combineLoras } from "#src/lora/combineLoras";
import { padLoraToSlotRank } from "#src/lora/padLoraToSlotRank";
import { getOrCreate, takeOne } from "@esposter/shared";

// The inputs of every slot the LoRAs touch.
// A slot one LoRA touches, at a rank the slot holds, takes its matrices as they are, with the user's strength as its
// Scale, so moving the slider changes the next image without combining again. A slot several LoRAs touch, or one whose
// Rank is over the slot's, is combined into one change at scale one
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

  return Array.from(slotChangesMap, ([slotName, changes]) => {
    const change = takeOne(changes, 0);
    if (changes.length === 1 && change.rank <= LORA_SLOT_RANK)
      return { ...padLoraToSlotRank(change), scale: change.scale, slotName };
    else return { ...combineLoras(changes, LORA_SLOT_RANK), scale: 1, slotName };
  });
};
