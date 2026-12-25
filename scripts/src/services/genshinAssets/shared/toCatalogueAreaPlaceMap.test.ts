import type { WorldArea } from "#src/models/genshinAssets/world/WorldArea";

import { WorldAreaType } from "#src/models/genshinAssets/world/WorldAreaType";
import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { toCatalogueAreaPlaceMap } from "#src/services/genshinAssets/shared/toCatalogueAreaPlaceMap";
import { RegionId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

const createArea = (
  overrides: Partial<Pick<WorldArea, "areaID1" | "areaNameTextMapHash" | "areaType" | "sceneID">>,
): Pick<WorldArea, "areaID1" | "areaNameTextMapHash" | "areaType" | "sceneID"> => ({
  areaID1: 1,
  areaNameTextMapHash: 1,
  areaType: WorldAreaType.Level1,
  sceneID: OPEN_WORLD_SCENE_ID,
  ...overrides,
});

describe(toCatalogueAreaPlaceMap, () => {
  const regions = [
    { areas: [{ id: "a", name: "a" }], id: RegionId.Liyue },
    { areas: [{ id: "b", name: "b" }], id: RegionId.Mondstadt },
  ];
  const textMap = new Map([
    ["1", "a"],
    ["2", "b"],
    ["3", "c"],
  ]);

  test("a level-one area is mapped to the catalogue area of its English name and the region holding it", () => {
    expect.hasAssertions();

    expect(
      toCatalogueAreaPlaceMap({
        areas: [createArea({}), createArea({ areaID1: 5, areaNameTextMapHash: 2 })],
        regions,
        textMap,
      }),
    ).toStrictEqual(
      new Map([
        [1, { areaId: "a", region: RegionId.Liyue }],
        [5, { areaId: "b", region: RegionId.Mondstadt }],
      ]),
    );
  });

  test("a level-two area, an area of another scene and an area the catalogue holds no name of are left out", () => {
    expect.hasAssertions();

    expect(
      toCatalogueAreaPlaceMap({
        areas: [
          createArea({ areaID1: 5, areaNameTextMapHash: 2, areaType: WorldAreaType.Level2 }),
          createArea({ areaID1: 6, areaNameTextMapHash: 2, sceneID: OPEN_WORLD_SCENE_ID + 1 }),
          createArea({ areaID1: 7, areaNameTextMapHash: 3 }),
        ],
        regions,
        textMap,
      }),
    ).toStrictEqual(new Map());
  });
});
