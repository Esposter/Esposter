import type { R2BucketClient } from "#src/models/cloudflare/R2BucketClient";
import type { HostedAssetLock, HostedAssetName } from "hosted-assets";

import { checkIsListedAt } from "#src/services/hostedAssets/checkIsListedAt";
import { checkNamedByScopes } from "#src/services/hostedAssets/checkNamedByScopes";
import { getLockRefs } from "#src/services/hostedAssets/getLockRefs";
import { toHostedAssetNames } from "#src/services/hostedAssets/toHostedAssetNames";
import { toHostedAssetPaths } from "#src/services/hostedAssets/toHostedAssetPaths";
import { toUniqueHostedAssetNames } from "#src/services/hostedAssets/toUniqueHostedAssetNames";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { getHostedAssetPath } from "hosted-assets";

// The paths of the indexes the locks name
const toIndexPaths = (locks: HostedAssetLock[]): Set<string> =>
  toHostedAssetPaths(toUniqueHostedAssetNames(locks.flatMap((lock) => toHostedAssetNames(lock.indexes))));
// Every object the locks reach in one bucket: each lock's objects and indexes, and the entries each index names.
// An index missing from the bucket aborts the read, since a prune that could not see one would take what it names.
// Two exceptions skip one, and the result lists it. An index of a scope in `skippedScopes` is one a publish that
// Replaces that scope stores again, so it reaches nothing. An index only `historyLocks` name, which the bucket's
// Listing confirms absent, is one whose revision cannot be restored, so nothing is protected by it
export const readHostedAssetReachableObjects = async (
  bucketClient: R2BucketClient,
  locks: HostedAssetLock[],
  skippedScopes: readonly string[],
  historyLocks: HostedAssetLock[] = [],
): Promise<{ objects: HostedAssetName[]; skippedIndexPaths: string[] }> => {
  const livePaths = toIndexPaths(locks);
  // An index a live lock names is never skipped, so a working tree or origin/main or origin/ai/queue head still aborts
  const historyOnlyPaths = new Set([...toIndexPaths(historyLocks)].filter((path) => !livePaths.has(path)));
  const skippedIndexPaths: string[] = [];
  const { indexes, objects } = await getLockRefs([...locks, ...historyLocks], async (index) => {
    const path = getHostedAssetPath(index);
    const indexJson = await bucketClient.get(path);
    if (indexJson !== undefined) return parseMachineJson(indexJson.toString("utf8"));
    if (checkNamedByScopes(index.scope, skippedScopes)) return {};
    if (historyOnlyPaths.has(path) && !(await checkIsListedAt(bucketClient, path))) {
      skippedIndexPaths.push(path);
      return {};
    }
    throw new InvalidOperationError(Operation.Read, path, "is named by a lock but missing from its bucket");
  });
  return { objects: [...objects, ...indexes], skippedIndexPaths };
};
