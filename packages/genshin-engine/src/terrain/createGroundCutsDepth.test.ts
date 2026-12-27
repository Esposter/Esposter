import { createGroundCutsDepth } from "#src/terrain/createGroundCutsDepth";
import { describe, expect, test } from "vitest";

describe(createGroundCutsDepth, () => {
  test("blends the nodes' depths across a cell, and lowers nothing past the runs", () => {
    expect.hasAssertions();

    const getDepth = createGroundCutsDepth({ runs: [{ column: -1, depths: [4, 2], row: 0 }], spacing: 2 });

    expect([getDepth(-2, 0), getDepth(-1, 0), getDepth(0, 0), getDepth(0, 1), getDepth(2, 0)]).toStrictEqual([
      4, 3, 2, 1, 0,
    ]);
  });
});
