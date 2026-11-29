import type { AppliedLora } from "image-diffusion";

import { LORA_SLOT_RANK } from "image-diffusion";

// Whether any slot's LoRAs sum to a rank over the slot's, which the combination then truncates to the slot's largest
// Components, so the reader is told the combination is not exact
export const checkLoraCombinationTruncated = (loras: readonly AppliedLora[]): boolean => {
  const slotRankMap = new Map<string, number>();
  for (const { layers } of loras)
    for (const { rank, slotName } of layers) slotRankMap.set(slotName, (slotRankMap.get(slotName) ?? 0) + rank);
  // A slot no LoRA has reached sums to nothing, so a missing entry is a rank of zero
  return [...slotRankMap.values()].some((rank) => rank > LORA_SLOT_RANK);
};
