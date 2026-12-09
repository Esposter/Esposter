import type { HostedAssetPublishResult } from "#src/models/hostedAssets/HostedAssetPublishResult";
import type { HostedAssetRecord } from "#src/models/hostedAssets/HostedAssetRecord";
import type { PublishHostedAssetsOptions } from "#src/models/hostedAssets/PublishHostedAssetsOptions";

import { HostedAssetPublishOutcome } from "#src/models/hostedAssets/HostedAssetPublishOutcome";
import { assertScopeUnclaimed } from "#src/services/hostedAssets/assertScopeUnclaimed";
import { checkNamedByScopes } from "#src/services/hostedAssets/checkNamedByScopes";
import { encodeStoredHostedAsset } from "#src/services/hostedAssets/encodeStoredHostedAsset";
import { formatHostedAssetLock } from "#src/services/hostedAssets/formatHostedAssetLock";
import { mergeHostedAssetLock } from "#src/services/hostedAssets/mergeHostedAssetLock";
import { publishHostedAssetsToBucket } from "#src/services/hostedAssets/publishHostedAssetsToBucket";
import { readHostedAssetReachableObjects } from "#src/services/hostedAssets/readHostedAssetReachableObjects";
import { CloudflareEnvironment } from "@esposter/db-schema";
import { InvalidOperationError, Operation } from "@esposter/shared";

// Stores what a plan names in every environment's bucket, and returns the entries it planned for the caller to merge
// Into the lock and commit. The caller commits only once this resolves: a failure in either bucket throws before then,
// So the committed lock never names data a reader cannot fetch, and a rerun converges on the same objects. A records
// Product's objects are stored zstd-compressed, and a files product's as their extension's table names
export const publishHostedAssets = async ({
  createBucketClientMap,
  currentLock,
  otherLocks,
  plan,
  product,
  scopes,
}: PublishHostedAssetsOptions): Promise<HostedAssetPublishResult> => {
  for (const scope of scopes) assertScopeUnclaimed(scope, otherLocks);
  const plannedKeys = [...Object.keys(plan.lock.objects), ...Object.keys(plan.lock.indexes)];
  const outsideScopeKey = plannedKeys.find((key) => !checkNamedByScopes(key, scopes));
  if (outsideScopeKey !== undefined)
    throw new InvalidOperationError(Operation.Update, outsideScopeKey, "is published outside the scopes it names");
  const nextLock = mergeHostedAssetLock(product, currentLock, scopes, plan.lock);
  // A lock that stays as it is makes no request, dry or real, since each object it names was read back when it was
  // Committed
  if (formatHostedAssetLock(nextLock) === formatHostedAssetLock(currentLock))
    return { outcome: HostedAssetPublishOutcome.Unchanged };
  // A dry run stops before any bucket, so it needs no credential and writes nothing
  if (!createBucketClientMap)
    return {
      nextLock,
      outcome: HostedAssetPublishOutcome.DryRun,
      records: plan.records,
      storedObjectCount: plan.records.length,
    };
  // A publish that changes the lock lists each bucket, and stores only the objects it lacks
  const bucketClientMap = createBucketClientMap();
  // Each bucket reads and encodes an object as it stores it, and keeps neither, so a publish holds one wave of bodies
  // Per bucket at a time, the buckets running side by side, rather than every object's encoded body until the run ends
  const encodeStored = async (record: HostedAssetRecord) =>
    encodeStoredHostedAsset(product, { bytes: await record.read(), extension: record.extension });
  const publishBucket = async (bucketClient: (typeof bucketClientMap)[CloudflareEnvironment]) => {
    // A publish replaces its scopes, so an index of one of them that the bucket lacks is stored again rather than read
    const { objects: reachableObjects } = await readHostedAssetReachableObjects(bucketClient, [currentLock], scopes);
    return publishHostedAssetsToBucket(bucketClient, plan.records, reachableObjects, encodeStored);
  };
  const [devCount, prodCount] = await Promise.all([
    publishBucket(bucketClientMap[CloudflareEnvironment.Development]),
    publishBucket(bucketClientMap[CloudflareEnvironment.Production]),
  ]);
  return {
    outcome: HostedAssetPublishOutcome.Published,
    plannedLock: plan.lock,
    storedObjectCount: plan.records.length,
    uploadedCountMap: { [CloudflareEnvironment.Development]: devCount, [CloudflareEnvironment.Production]: prodCount },
  };
};
