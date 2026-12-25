import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { regionGroundPaintSchema } from "#src/models/world/RegionGroundPaint";
import { readGameData } from "#src/services/data/readGameData";

// A region's ground paint, read by the key the lock holds for it as the region's ground comes within reach. A region
// The lock holds no paint for has none
export const readRegionGroundPaint = async (
  gameDataBaseUrl: string,
  regionId: string,
): Promise<RegionGroundPaint | undefined> => {
  const regionKeys: Partial<Record<string, Record<string, GameDataKey>>> = GameDataKeys.regions;
  const key = regionKeys[regionId]?.["ground-paint"];
  return key ? readGameData(gameDataBaseUrl, key, regionGroundPaintSchema) : undefined;
};
