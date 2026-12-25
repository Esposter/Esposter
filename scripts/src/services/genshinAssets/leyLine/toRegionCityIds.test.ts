import { toRegionCityIds } from "#src/services/genshinAssets/leyLine/toRegionCityIds";
import { RegionId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

describe(toRegionCityIds, () => {
  test("files each region under the city its areas make it", () => {
    expect.hasAssertions();

    expect(
      toRegionCityIds(
        new Map([
          [1, RegionId.Mondstadt],
          [7, RegionId.NodKrai],
        ]),
      ),
    ).toStrictEqual({ mondstadt: 1, "nod-krai": 7 });
  });

  test("throws for a region holding two cities, which the world reads one city of", () => {
    expect.hasAssertions();

    expect(() =>
      toRegionCityIds(
        new Map([
          [1, RegionId.Mondstadt],
          [9, RegionId.Mondstadt],
        ]),
      ),
    ).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: mondstadt, holds cities 1 and 9]`,
    );
  });
});
