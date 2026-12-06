import type { LoraChange } from "#src/models/LoraChange";

import { combineLoras } from "#src/lora/combineLoras";
import { getSlotChange } from "#src/lora/getSlotChange.test";
import { describe, expect, test } from "vitest";

describe(combineLoras, () => {
  // Each change is rank one: one column of its up matrix and one row of its down matrix
  const baseChange = { inputDimension: 2, outputDimension: 2, rank: 1, scale: 1 };
  const first: LoraChange = { ...baseChange, down: Float32Array.of(1, 0), up: Float32Array.of(3, 0) };
  const second: LoraChange = { ...baseChange, down: Float32Array.of(0, 1), up: Float32Array.of(0, 2) };

  test("changes within the slot's rank are placed side by side", () => {
    expect.hasAssertions();

    expect(combineLoras([first, { ...second, scale: 0.5 }], 2)).toStrictEqual({
      down: Float32Array.of(1, 0, 0, 1),
      up: Float32Array.of(3, 0, 0, 1),
    });
  });

  test("a combination over the slot's rank keeps its largest components", () => {
    expect.hasAssertions();

    const combined = combineLoras([first, second], 1);

    expect(getSlotChange(combined, 1)).toStrictEqual([3, 0, 0, 0]);
  });

  // Overlapping changes are not orthogonal, so only a decomposition that rotates them keeps the largest component
  test("overlapping LoRAs truncate to their best rank-one change", () => {
    expect.hasAssertions();

    const combined = combineLoras(
      [
        { ...baseChange, down: Float32Array.of(1, 0), up: Float32Array.of(1, 1) },
        { ...baseChange, down: Float32Array.of(1, 1), up: Float32Array.of(1, 0) },
      ],
      1,
    );

    expect(getSlotChange(combined, 1)).toStrictEqual([2.06066, 0.85355, 0.85355, 0.35355]);
  });
});
