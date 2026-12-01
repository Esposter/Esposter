import type { HomeArea } from "#src/models/home/HomeArea";
import type { HomeFurnishing } from "#src/models/home/HomeFurnishing";

import { createHomePlacement } from "#src/services/home/createHomePlacement.test";
import { placeHomeFurnishingSet } from "#src/services/home/placeHomeFurnishingSet";
import { describe, expect, test } from "vitest";

describe(placeHomeFurnishingSet, () => {
  const SCENE_ID = 2;
  const AREA_ID = 1;
  const LOAD_LIMIT = 100;
  const FIRST_FURNISHING_ID = 3;
  const SECOND_FURNISHING_ID = 4;
  const HEAVY_FURNISHING_ID = 5;
  const areas: HomeArea[] = [
    { areaId: AREA_ID, isExterior: false, loadLimit: LOAD_LIMIT, orangeLoad: 60, redLoad: 90, sceneId: SCENE_ID },
  ];
  const furnishings: HomeFurnishing[] = [
    { discountLoad: 40, itemId: FIRST_FURNISHING_ID, load: 40 },
    { discountLoad: 60, itemId: SECOND_FURNISHING_ID, load: 60 },
    { discountLoad: 41, itemId: HEAVY_FURNISHING_ID, load: 41 },
  ];

  test("a set is placed whole when every furnishing fits", () => {
    expect.hasAssertions();

    const set = [createHomePlacement(FIRST_FURNISHING_ID), createHomePlacement(SECOND_FURNISHING_ID)];

    expect(placeHomeFurnishingSet([], set, { areas, furnishings })).toStrictEqual(set);
  });

  test("a set is refused whole when one of its furnishings would pass the area's load", () => {
    expect.hasAssertions();

    const placements = [createHomePlacement(FIRST_FURNISHING_ID)];
    const set = [createHomePlacement(SECOND_FURNISHING_ID), createHomePlacement(HEAVY_FURNISHING_ID)];

    expect(placeHomeFurnishingSet(placements, set, { areas, furnishings })).toBeUndefined();
    expect(placements).toStrictEqual([createHomePlacement(FIRST_FURNISHING_ID)]);
  });
});
