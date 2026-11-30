import type { LoadedRegion } from "#src/models/world/LoadedRegion";

import { describe } from "vitest";

export const createLoadedRegion = (id: string): LoadedRegion => ({
  enemyCamps: [],
  goToPlaces: [],
  id,
  landmarks: [],
  outcropPlaces: [],
  regionPalettes: {},
  residents: [],
  rivers: [],
  waterfalls: [],
});

describe.todo("createLoadedRegion");
