import { mergeLabelledCells } from "#src/services/genshinAssets/fit/mergeLabelledCells";
import { describe, expect, test } from "vitest";

describe(mergeLabelledCells, () => {
  test("gathers cells of one label into rectangles, and leaves a cell with none out", () => {
    expect.hasAssertions();

    expect(mergeLabelledCells([0, 0, 1, 0, 0, undefined], 3)).toStrictEqual([
      { column: 0, depth: 2, label: 0, row: 0, width: 2 },
      { column: 2, depth: 1, label: 1, row: 0, width: 1 },
    ]);
  });
});
