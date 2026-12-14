import type { HostedAssetObject } from "hosted-assets";

import { InvalidOperationError, Operation } from "@esposter/shared";

// The lock's object under a key, which the lock must hold: a key it does not is refused rather than read as absent
export const getGameDataLockObject = (
  lockObjects: Readonly<Record<string, HostedAssetObject>>,
  key: string,
): HostedAssetObject => {
  const object = Object.hasOwn(lockObjects, key) ? lockObjects[key] : undefined;
  if (object === undefined) throw new InvalidOperationError(Operation.Read, key, "is not in the game data lock");
  return object;
};
