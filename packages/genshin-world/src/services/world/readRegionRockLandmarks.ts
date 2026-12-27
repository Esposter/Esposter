import type { RegionId } from "#src/models/shared/RegionId";
import type { RockLandmark } from "#src/models/world/RockLandmark";

import { rockRecordSchema } from "#src/models/world/RockRecord";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { toRockLandmarks } from "#src/services/world/toRockLandmarks";

// A region's rock landmarks, read from its rocks record by the key the lock holds for it, as the region comes
// Within reach. A region the lock holds no rocks record for draws none
export const readRegionRockLandmarks = async (gameDataBaseUrl: string, regionId: RegionId): Promise<RockLandmark[]> => {
  const rockRecord = await readRegionRecord(gameDataBaseUrl, regionId, "rocks", rockRecordSchema);
  return rockRecord ? toRockLandmarks(regionId, rockRecord) : [];
};
