import type { LoraChange } from "#src/models/LoraChange";
import type { LoraMatrices } from "#src/models/LoraMatrices";

import { LORA_SLOT_RANK } from "#src/constants";

// One change's matrices at its own rank, zero-padded to the slot's rank, which the graph's fixed shape requires
export const padLoraToSlotRank = (change: LoraChange): LoraMatrices => {
  const down = new Float32Array(LORA_SLOT_RANK * change.inputDimension);
  down.set(change.down);
  const up = new Float32Array(change.outputDimension * LORA_SLOT_RANK);
  for (let row = 0; row < change.outputDimension; row++)
    for (let component = 0; component < change.rank; component++)
      up[row * LORA_SLOT_RANK + component] = change.up[row * change.rank + component] ?? 0;
  return { down, up };
};
