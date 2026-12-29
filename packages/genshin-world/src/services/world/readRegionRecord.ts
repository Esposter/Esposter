import type { RegionRecordName } from "#src/models/world/RegionRecordName";
import type { z } from "zod";

import { readGameData } from "#src/services/data/readGameData";
import { getRegionRecordKey } from "#src/services/world/getRegionRecordKey";

// One of a region's own records, `regions/<region>/<name>`, read by the key the lock holds for it as the region comes
// Within reach. A region the lock holds no such record for has none
export const readRegionRecord = async <TRecord>(
  gameDataBaseUrl: string,
  regionId: string,
  name: RegionRecordName,
  schema: z.ZodType<TRecord>,
): Promise<TRecord | undefined> => {
  const key = getRegionRecordKey(regionId, name);
  return key ? readGameData(gameDataBaseUrl, key, schema) : undefined;
};
