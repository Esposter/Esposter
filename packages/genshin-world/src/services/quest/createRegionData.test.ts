import type { RegionData } from "#src/models/world/RegionData";

import { RegionId } from "#src/models/shared/RegionId";
import { describe } from "vitest";

// A region holding one go-to place at its origin and nothing else: a suite overrides the fields its case reads
export const createRegionData = (overrides: Partial<RegionData> = {}): RegionData => ({
  enemyCamps: [],
  goToPlaces: [{ id: "place", position: { x: 0, z: 0 }, radius: 10 }],
  id: RegionId.Mondstadt,
  landmarks: [],
  outcropPlaces: [],
  residents: [],
  rivers: [],
  waterfalls: [],
  waters: [],
  ...overrides,
});

describe.todo("createRegionData");
