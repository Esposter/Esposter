import { traceCoveredGrid } from "#src/services/genshinAssets/fit/traceCoveredGrid";
import { describe, expect, test } from "vitest";

describe(traceCoveredGrid, () => {
  const size = 16;
  const cover = (width: number, height: number) =>
    Uint8Array.from({ length: size * size }, (_value, cell) =>
      cell % size < width && Math.floor(cell / size) < height ? 1 : 0,
    );

  test("a covered block is one loop round its corners", () => {
    expect.hasAssertions();

    expect(traceCoveredGrid(cover(size / 2, size), { height: size, tolerance: 1, width: size })).toStrictEqual([
      [
        [0, 0],
        [size / 2, 0],
        [size / 2, size],
        [0, size],
      ],
    ]);
  });

  test("a strip thinner than the tolerance leaves no loop rather than an empty one", () => {
    expect.hasAssertions();

    expect(traceCoveredGrid(cover(size, 1), { height: size, tolerance: 2, width: size })).toStrictEqual([]);
  });
});
