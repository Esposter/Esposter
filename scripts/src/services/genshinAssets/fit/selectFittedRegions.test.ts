import type { InteractiveMapRegionFit } from "#src/models/genshinAssets/points/InteractiveMapRegionFit";

import { selectFittedRegions } from "#src/services/genshinAssets/fit/selectFittedRegions";
import { INTERACTIVE_MAP_FIT_BAR } from "#src/services/genshinAssets/points/constants";
import { RegionId } from "genshin-world/definitions";
import { describe, expect, test } from "vitest";

const createRegionFit = (region: RegionId, residual: number | undefined): InteractiveMapRegionFit => ({
  matched: 0,
  oculusCount: 0,
  oculusWikiCount: 0,
  region,
  residual,
});

describe(selectFittedRegions, () => {
  const regionFits = [
    createRegionFit(RegionId.Mondstadt, INTERACTIVE_MAP_FIT_BAR),
    createRegionFit(RegionId.Liyue, INTERACTIVE_MAP_FIT_BAR + 1),
  ];

  test("a region whose map fit passes has its waypoints in the world", () => {
    expect.hasAssertions();

    expect(selectFittedRegions(regionFits, [RegionId.Mondstadt, RegionId.Liyue])).toStrictEqual([RegionId.Mondstadt]);
  });

  test("a region whose map fit is over its bar has no waypoints", () => {
    expect.hasAssertions();

    expect(selectFittedRegions(regionFits, [RegionId.Liyue])).toStrictEqual([]);
  });
});
