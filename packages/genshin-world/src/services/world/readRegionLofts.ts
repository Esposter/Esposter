import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { RegionId } from "#src/models/shared/RegionId";
import type { LoftsRecord } from "#src/models/world/LoftsRecord";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readGameData } from "#src/services/data/readGameData";

// A region's lofts, its buildings and cliffs, read from its lofts record by the key the lock holds for it, as the
// Region comes within reach. A region the lock holds no lofts record for has none
export const readRegionLofts = async (
  gameDataBaseUrl: string,
  regionId: RegionId,
): Promise<LoftsRecord | undefined> => {
  const regionKeys: Partial<Record<string, Record<string, GameDataKey>>> = GameDataKeys.regions;
  const key = regionKeys[regionId]?.lofts;
  return key ? readGameData(gameDataBaseUrl, key, loftsRecordSchema) : undefined;
};
