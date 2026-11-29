import type { LoraChange } from "#src/models/LoraChange";

import { combineLoras } from "#src/lora/combineLoras";
import { readSlotChange } from "#src/lora/readSlotChange.test";
import { describe, expect, test } from "vitest";

describe(combineLoras, () => {
  // Each change is rank one: one column of its up matrix and one row of its down matrix
  const first: LoraChange = {
    down: Float32Array.of(1, 0),
    inputDimension: 2,
    outputDimension: 2,
    rank: 1,
    scale: 1,
    up: Float32Array.of(3, 0),
  };
  const second: LoraChange = {
    down: Float32Array.of(0, 1),
    inputDimension: 2,
    outputDimension: 2,
    rank: 1,
    scale: 1,
    up: Float32Array.of(0, 2),
  };

  test("a combination over the slot's rank keeps its largest components", () => {
    expect.hasAssertions();

    const combined = combineLoras([first, second], 1);

    expect(readSlotChange({ ...combined, scale: 1 }, 1)).toStrictEqual([3, 0, 0, 0]);
  });

  // Overlapping changes are not orthogonal, so only a decomposition that rotates them keeps the largest component
  test("overlapping LoRAs truncate to their best rank-one change", () => {
    expect.hasAssertions();

    const combined = combineLoras(
      [
        {
          down: Float32Array.of(1, 0),
          inputDimension: 2,
          outputDimension: 2,
          rank: 1,
          scale: 1,
          up: Float32Array.of(1, 1),
        },
        {
          down: Float32Array.of(1, 1),
          inputDimension: 2,
          outputDimension: 2,
          rank: 1,
          scale: 1,
          up: Float32Array.of(1, 0),
        },
      ],
      1,
    );

    expect(readSlotChange({ ...combined, scale: 1 }, 1)).toStrictEqual([2.06066, 0.85355, 0.85355, 0.35355]);
  });
});
