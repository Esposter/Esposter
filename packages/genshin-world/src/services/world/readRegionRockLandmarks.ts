import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { RegionId } from "#src/models/shared/RegionId";
import type { RockLandmark } from "#src/models/world/RockLandmark";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { rockRecordSchema } from "#src/models/world/RockRecord";
import { readGameData } from "#src/services/data/readGameData";
import { toRockLandmarks } from "#src/services/world/toRockLandmarks";

// A region's rock landmarks, read from its rocks record by the key the lock holds for it, as the region comes
// Within reach. A region the lock holds no rocks record for draws none
export const readRegionRockLandmarks = async (gameDataBaseUrl: string, regionId: RegionId): Promise<RockLandmark[]> => {
  const regionKeys: Partial<Record<string, Record<string, GameDataKey>>> = GameDataKeys.regions;
  const key = regionKeys[regionId]?.rocks;
  if (key === undefined) return [];
  const gameData = await readGameData(gameDataBaseUrl, key, rockRecordSchema);
  return toRockLandmarks(regionId, gameData);
};
