import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { RegionRecordName } from "#src/models/world/RegionRecordName";

import { GameDataKeys } from "#src/generated/gameDataKeys";

// The key the lock holds one of a region's own records by, `regions/<region>/<name>`, none for a region without one
export const getRegionRecordKey = (regionId: string, name: RegionRecordName): GameDataKey | undefined => {
  const regionKeys: Partial<Record<string, Partial<Record<RegionRecordName, GameDataKey>>>> = GameDataKeys.regions;
  return regionKeys[regionId]?.[name];
};
