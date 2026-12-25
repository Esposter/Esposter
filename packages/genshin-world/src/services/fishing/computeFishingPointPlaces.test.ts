import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";

import { RegionId } from "#src/models/shared/RegionId";
import { computeFishingPointPlaces } from "#src/services/fishing/computeFishingPointPlaces";
import { describe, expect, test } from "vitest";

describe(computeFishingPointPlaces, () => {
  const point: FishingPointPlace = { id: "1", position: { x: 1, z: 2 } };
  const fishingPoints = { [RegionId.Mondstadt]: [point] };

  test("a point with fish left shows its ring", () => {
    expect.hasAssertions();

    expect(computeFishingPointPlaces(fishingPoints, [RegionId.Mondstadt], () => true)).toStrictEqual([point]);
  });

  test("a point whose stock is empty shows no ring", () => {
    expect.hasAssertions();

    expect(computeFishingPointPlaces(fishingPoints, [RegionId.Mondstadt], () => false)).toStrictEqual([]);
  });
});
