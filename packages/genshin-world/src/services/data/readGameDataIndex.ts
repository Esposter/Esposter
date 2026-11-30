import type { GameDataIndexKey } from "#src/generated/gameDataKeys";

import { gameDataLock } from "#src/services/data/gameDataLock";
import { getGameDataLockObject } from "#src/services/data/getGameDataLockObject";
import { readGameDataObject } from "#src/services/data/readGameDataObject";
import { getHostedAssetUrl, hostedAssetIndexSchema } from "hosted-assets";

// An index object as the lock names it: each entry id mapped to the sha256 of that entry's record
export const readGameDataIndex = async (
  gameDataBaseUrl: string,
  indexKey: GameDataIndexKey,
): Promise<Record<string, string>> => {
  const indexObject = getGameDataLockObject(gameDataLock.indexes, indexKey);
  return hostedAssetIndexSchema.parse(await readGameDataObject(getHostedAssetUrl(gameDataBaseUrl, indexObject)));
};
