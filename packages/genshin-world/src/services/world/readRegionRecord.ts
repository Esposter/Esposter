import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { z } from "zod";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { readGameData } from "#src/services/data/readGameData";

type RegionRecordName = {
  [TRegion in keyof typeof GameDataKeys.regions]: keyof (typeof GameDataKeys.regions)[TRegion];
}[keyof typeof GameDataKeys.regions];
// One of a region's own records, `regions/<region>/<name>`, read by the key the lock holds for it as the region comes
// Within reach. A region the lock holds no such record for has none
export const readRegionRecord = async <TRecord>(
  gameDataBaseUrl: string,
  regionId: string,
  name: RegionRecordName,
  schema: z.ZodType<TRecord>,
): Promise<TRecord | undefined> => {
  const regionKeys: Partial<Record<string, Partial<Record<RegionRecordName, GameDataKey>>>> = GameDataKeys.regions;
  const key = regionKeys[regionId]?.[name];
  return key ? readGameData(gameDataBaseUrl, key, schema) : undefined;
};
