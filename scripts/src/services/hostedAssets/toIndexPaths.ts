import type { HostedAssetLock } from "hosted-assets";

import { toHostedAssetNames } from "#src/services/hostedAssets/toHostedAssetNames";
import { toHostedAssetPaths } from "#src/services/hostedAssets/toHostedAssetPaths";
import { toUniqueHostedAssetNames } from "#src/services/hostedAssets/toUniqueHostedAssetNames";

// The paths of the indexes the locks name
export const toIndexPaths = (locks: HostedAssetLock[]): Set<string> =>
  toHostedAssetPaths(toUniqueHostedAssetNames(locks.flatMap((lock) => toHostedAssetNames(lock.indexes))));
