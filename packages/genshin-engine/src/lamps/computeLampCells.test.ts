import type { LampCells } from "#src/models/lamps/LampCells";

import { computeLampCells } from "#src/lamps/computeLampCells";
import { LAMP_CELL_SIZE } from "#src/lamps/constants";
import { createLamp } from "#src/lamps/createLamp.test";
import { describe, expect, test } from "vitest";

// The lamps a cube lists, by the cube's place along each axis
const readCell = ({ counts: [width, height], entries }: LampCells, x: number, y: number, z: number): number[] => {
  const cell = (z * height + y) * width + x;
  return Array.from(entries.slice(entries[cell], entries[cell + 1]), Number);
};

describe(computeLampCells, () => {
  test("a lamp is listed by the cubes its light touches and no others", () => {
    expect.hasAssertions();

    // The first lamp stands in the first cube, and the second three cubes along
    const lamps = [createLamp(), createLamp({ position: [LAMP_CELL_SIZE * 3, 0, 0] })];
    const cells = computeLampCells(lamps);

    expect(cells.counts).toStrictEqual([4, 1, 1]);
    expect(cells.origin).toStrictEqual([-1, -1, -1]);
    expect([0, 1, 2, 3].map((x) => readCell(cells, x, 0, 0))).toStrictEqual([[0], [], [], [1]]);
  });

  test("no lamps leave no cubes", () => {
    expect.hasAssertions();

    expect(computeLampCells([])).toStrictEqual({ counts: [0, 0, 0], entries: new Float32Array(1), origin: [0, 0, 0] });
  });
});
