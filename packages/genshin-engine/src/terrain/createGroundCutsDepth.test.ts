import { createGroundCutsDepth } from "#src/terrain/createGroundCutsDepth";
import { createGroundCutsGrid } from "#src/terrain/createGroundCutsGrid";
import { describe, expect, test } from "vitest";

describe(createGroundCutsDepth, () => {
  test("blends the nodes' depths across a cell, and lowers nothing past the runs", () => {
    expect.hasAssertions();

    const getDepth = createGroundCutsDepth(
      createGroundCutsGrid({ runs: [{ column: -1, depths: [4, 2], row: 0 }], spacing: 2 }),
    );

    expect([getDepth(-2, 0), getDepth(-1, 0), getDepth(0, 0), getDepth(0, 1), getDepth(2, 0)]).toStrictEqual([
      4, 3, 2, 1, 0,
    ]);
  });

  test("reads a node of one row as no part of the row beside it", () => {
    expect.hasAssertions();

    const getDepth = createGroundCutsDepth(
      createGroundCutsGrid({
        runs: [
          { column: 0, depths: [1, 1], row: 0 },
          { column: 0, depths: [2], row: 1 },
        ],
        spacing: 1,
      }),
    );

    expect([getDepth(0, 1), getDepth(1, 1), getDepth(2, 0), getDepth(-1, 1)]).toStrictEqual([2, 0, 0, 0]);
  });
});
