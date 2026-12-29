import type { RegionId } from "#src/models/shared/RegionId";
import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { describe } from "vitest";

// A region with nothing in it, so a suite's only reads of it are the records the suite sets up
export const createLoadedRegion = (id: RegionId): LoadedRegion => ({
  enemyCamps: [],
  goToPlaces: [],
  gradeLutMap: new Map(),
  haloGroups: [],
  id,
  lamps: [],
  landmarkModelMap: new Map(),
  landmarks: [],
  outcropPlaces: [],
  regionPalettes: {},
  residents: [],
  rivers: [],
  waterfalls: [],
  waters: [],
});

describe.todo("createLoadedRegion");
