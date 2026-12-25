import type { RegionId } from "#src/models/shared/RegionId";
import type { RegionSky } from "#src/models/world/RegionSky";

import { WINDRISE_SKY } from "#src/services/windrise/windriseSky";
import { RegionIdSkyMap } from "#src/services/world/RegionIdSkyMap";

// The sky over a region, and Windrise's over the open sea, which is in none
export const getRegionSky = (regionId: "" | RegionId): RegionSky =>
  regionId ? RegionIdSkyMap[regionId] : WINDRISE_SKY;
