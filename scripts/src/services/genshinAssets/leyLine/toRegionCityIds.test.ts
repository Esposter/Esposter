import { toRegionCityIds } from "#src/services/genshinAssets/leyLine/toRegionCityIds";
import { describe, expect, test } from "vitest";

describe(toRegionCityIds, () => {
  test("files each region under the city its areas make it", () => {
    expect.hasAssertions();

    expect(
      toRegionCityIds(
        new Map([
          [1, "a"],
          [7, "b"],
        ]),
      ),
    ).toStrictEqual({ a: 1, b: 7 });
  });

  test("throws for a region holding two cities, which the world reads one city of", () => {
    expect.hasAssertions();

    expect(() =>
      toRegionCityIds(
        new Map([
          [1, "a"],
          [9, "a"],
        ]),
      ),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: a, holds cities 1 and 9]`,
    );
  });
});
