import type { Vector } from "#src/models/shared/Vector";

import { traceIconRegions } from "#src/services/genshinAssets/fit/traceIconRegions";
import { describe, expect, test } from "vitest";

describe(traceIconRegions, () => {
  const cells = 64;
  const red: Vector = [1, 0, 0];
  const blue: Vector = [0, 0, 1];
  // A grid's cells as an icon's rows run, from the top, each coloured by its column and row or left clear
  const colourCells = (toColour: (column: number, row: number) => undefined | Vector) => {
    const cellColourMap = new Map<number, Vector>();
    for (let row = 0; row < cells; row++)
      for (let column = 0; column < cells; column++) {
        const colour = toColour(column, row);
        if (colour) cellColourMap.set(row * cells + column, colour);
      }
    return cellColourMap;
  };

  test("a traced icon outline is loops in its own unit square", () => {
    expect.hasAssertions();

    const regions = traceIconRegions(
      colourCells((column) => (column < cells / 2 ? red : undefined)),
      cells,
    );

    expect(regions).toStrictEqual([
      {
        color: 0xff0000,
        loops: [
          [
            [0, 0],
            [0.5, 0],
            [0.5, 1],
            [0, 1],
          ],
        ],
      },
    ]);
  });

  test("a smaller colour is laid over the whole outline, which the larger one fills", () => {
    expect.hasAssertions();

    // The top quarter blue and the rest red
    const regions = traceIconRegions(
      colourCells((_column, row) => (row < cells / 4 ? blue : red)),
      cells,
    );

    expect(regions[0]?.loops).toStrictEqual([
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    ]);
    expect(
      regions
        .at(-1)
        ?.loops.flat()
        .every(([, y]) => y > 0.5),
    ).toBe(true);
  });

  test("an icon too thin to enclose any area has no region", () => {
    expect.hasAssertions();

    const regions = traceIconRegions(
      colourCells((_column, row) => (row === 0 ? red : undefined)),
      cells,
    );

    expect(regions).toStrictEqual([]);
  });
});
