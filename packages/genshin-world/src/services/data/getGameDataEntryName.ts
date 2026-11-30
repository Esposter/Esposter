import type { HostedAssetName } from "hosted-assets";

import { gameDataLock } from "#src/services/data/gameDataLock";
import { getGameDataLockObject } from "#src/services/data/getGameDataLockObject";
import { getHostedAssetEntryName } from "hosted-assets";

// The name an entry of a game data index is stored under, named by the lock's entry for that index
export const getGameDataEntryName = (indexKey: string, sha256: string): HostedAssetName =>
  getHostedAssetEntryName(getGameDataLockObject(gameDataLock.indexes, indexKey), sha256);
