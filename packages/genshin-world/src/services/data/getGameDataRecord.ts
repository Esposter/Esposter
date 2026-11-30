import type { GameDataKey } from "#src/generated/gameDataKeys";
import type { HostedAssetObject } from "hosted-assets";

import { gameDataLock } from "#src/services/data/gameDataLock";
import { getGameDataLockObject } from "#src/services/data/getGameDataLockObject";

// The lock's entry for a record read by its key, which names the object the record is stored as
export const getGameDataRecord = (key: GameDataKey): HostedAssetObject =>
  getGameDataLockObject(gameDataLock.objects, key);
