import type { RegionId } from "#src/models/shared/RegionId";
import type { RegionSky } from "#src/models/world/RegionSky";

import { WINDRISE_SKY } from "#src/services/windrise/windriseSky";
import { RegionIdSkyMap } from "#src/services/world/RegionIdSkyMap";

// The sky over a region, or over one of its subareas where that has a sky of its own. The open sea is in no region and
// Stands under Windrise's
export const getRegionSky = (regionId: "" | RegionId, subareaId: string): RegionSky => {
  const regionSky = regionId ? RegionIdSkyMap[regionId] : WINDRISE_SKY;
  return regionSky.subareaSkyMap?.[subareaId] ?? regionSky;
};
