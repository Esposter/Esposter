import { describe } from "vitest";

// A slot's change to its two-by-two layer, its up matrix times its down matrix over the slot's rank at its scale.
// Rounded, since the slots are float32 and a comparison reads only the digits both sides keep
export const readSlotChange = (
  { down, scale, up }: { down: Float32Array; scale: number; up: Float32Array },
  rank: number,
): number[] =>
  Array.from({ length: 4 }, (_value, index) => {
    const row = Math.floor(index / 2);
    const column = index % 2;
    let sum = 0;
    for (let component = 0; component < rank; component++)
      sum += (up[row * rank + component] ?? 0) * (down[component * 2 + column] ?? 0);
    return Number((scale * sum).toFixed(5));
  });

describe.todo("readSlotChange");
