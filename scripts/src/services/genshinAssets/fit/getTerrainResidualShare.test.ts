import { getTerrainResidualShare } from "#src/services/genshinAssets/fit/getTerrainResidualShare";
import { describe, expect, test } from "vitest";

describe(getTerrainResidualShare, () => {
  test("keeps a residual whole where the ground holds its gate with it", () => {
    expect.hasAssertions();

    expect(getTerrainResidualShare([1, -1], [1, 1], 2)).toBe(1);
  });

  test("holds a residual down to where the ground composed with it reads its gate", () => {
    expect.hasAssertions();

    // Misses of 3 beside a residual of 8 square to 73, and the gate's 25 leaves the residual 16 of its 64
    expect(getTerrainResidualShare([3, -3], [8, 8], 5)).toBe(0.5);
  });

  test("leaves the residual of a ground that misses its gate alone, which is refused whatever it draws", () => {
    expect.hasAssertions();

    expect(getTerrainResidualShare([3, -3], [8, 8], 2)).toBe(1);
  });
});
