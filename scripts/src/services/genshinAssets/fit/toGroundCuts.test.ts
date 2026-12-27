import { toGroundCuts } from "#src/services/genshinAssets/fit/toGroundCuts";
import { describe, expect, test } from "vitest";

describe(toGroundCuts, () => {
  test("cuts the ground to its clearance beneath each floor it stands above, in runs of neighbours", () => {
    expect.hasAssertions();

    // A floor already clear of the ground parts two runs
    const floors = new Map([
      [
        0,
        new Map([
          [0, 0],
          [1, -1],
          [2, 2],
          [3, 0],
        ]),
      ],
    ]);

    expect(toGroundCuts(floors, () => 1, { clearance: 0.5, spacing: 2 })).toStrictEqual({
      runs: [
        { column: 0, depths: [1.5, 2.5], row: 0 },
        { column: 3, depths: [1.5], row: 0 },
      ],
      spacing: 2,
    });
  });
});
