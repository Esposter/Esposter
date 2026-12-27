import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { RegionId } from "#src/models/shared/RegionId";
import type { Halo } from "genshin-engine";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { halosRecordSchema } from "#src/models/world/HalosRecord";
import { readGameData } from "#src/services/data/readGameData";

// A region's halos, the soft light round its lamps and over its streets, read from its halos record by the key the lock
// Holds for it, as the region comes within reach. A region the lock holds no halos record for has none
export const readRegionHalos = async (gameDataBaseUrl: string, regionId: RegionId): Promise<Halo[]> => {
  const regionKeys: Partial<Record<string, Record<string, GameDataKey>>> = GameDataKeys.regions;
  const key = regionKeys[regionId]?.halos;
  if (!key) return [];
  const { halos } = await readGameData(gameDataBaseUrl, key, halosRecordSchema);
  return halos;
};
