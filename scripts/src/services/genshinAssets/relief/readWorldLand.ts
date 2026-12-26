import type { WorldLand } from "#src/models/genshinAssets/relief/WorldLand";

import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { readRegionData } from "#src/services/genshinAssets/shared/readRegionData";
import { readWorldGroundHeight } from "#src/services/genshinAssets/shared/readWorldGroundHeight";
import { createWaterLevelQuery, NO_WATER_LEVEL } from "genshin-engine";
import { RegionIds } from "genshin-world/definitions";

// The least height dry land is given, so ground lying lower than the sea with no water over it is not drawn as water
const DRY_HEIGHT_MIN = 0.1;
// The world's ground and waters together, read once for every region. Land with no water over it, between a region's
// Own ponds, stands over the sea
export const readWorldLand = async (): Promise<WorldLand> => {
  const [getGroundHeight, { level: seaLevel }, regionWaters] = await Promise.all([
    readWorldGroundHeight(),
    readPublishedGameData<{ level: number }>("windrise/water"),
    Promise.all(Array.from(RegionIds, async (region) => (await readRegionData(region)).data.waters ?? [])),
  ]);
  const getWaterLevel = createWaterLevelQuery(seaLevel, regionWaters);
  return {
    getGroundHeight,
    getHeightOverWater: (x, z) => {
      const waterLevel = getWaterLevel(x, z);
      const groundHeight = getGroundHeight(x, z);
      return waterLevel === NO_WATER_LEVEL
        ? Math.max(groundHeight - seaLevel, DRY_HEIGHT_MIN)
        : groundHeight - waterLevel;
    },
  };
};
