import type { LoraChange } from "#src/models/LoraChange";
import type { LoraMatrices } from "#src/models/LoraMatrices";

import { stackLoras } from "#src/lora/stackLoras";
import { truncateLoraMatrices } from "#src/lora/truncateLoraMatrices";

// The matrices one slot takes for the LoRAs' changes to its layer. Where their ranks sum to within the slot's, the
// Changes side by side are their sum exactly; past it, only the sum's largest components fit
export const combineLoras = (changes: readonly LoraChange[], slotRank: number): LoraMatrices => {
  let summedRank = 0;
  for (const { rank } of changes) summedRank += rank;
  const stacked = stackLoras(changes, Math.max(summedRank, slotRank));
  return summedRank > slotRank ? truncateLoraMatrices(stacked, summedRank, slotRank) : stacked;
};
