import type { LoraChange } from "#src/models/LoraChange";
import type { LoraMatrices } from "#src/models/LoraMatrices";

import { takeOne } from "@esposter/shared";

// Several changes to one layer as one pair of matrices `width` columns wide, their up columns side by side, each at its
// Scale, and their down rows one under another. The pair's product is the sum of the changes exactly, and the columns
// Past their summed rank are zero
export const stackLoras = (changes: readonly LoraChange[], width: number): LoraMatrices => {
  const { inputDimension, outputDimension } = takeOne(changes, 0);
  const down = new Float32Array(width * inputDimension);
  const up = new Float32Array(outputDimension * width);
  let offset = 0;
  for (const change of changes) {
    down.set(change.down, offset * inputDimension);
    for (let row = 0; row < outputDimension; row++)
      for (let component = 0; component < change.rank; component++)
        up[row * width + offset + component] = change.scale * (change.up[row * change.rank + component] ?? 0);
    offset += change.rank;
  }
  return { down, up };
};
