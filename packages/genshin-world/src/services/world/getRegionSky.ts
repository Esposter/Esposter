import type { RegionSky } from "#src/models/world/RegionSky";

import { WINDRISE_SKY } from "#src/services/windrise/windriseSky";
import { RegionIdSkyMap } from "#src/services/world/RegionIdSkyMap";

export const getRegionSky = (regionId: string): RegionSky => RegionIdSkyMap[regionId] ?? WINDRISE_SKY;
