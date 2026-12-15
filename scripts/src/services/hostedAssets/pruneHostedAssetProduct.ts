import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { createHostedAssetBucketClientMap } from "#src/services/hostedAssets/createHostedAssetBucketClientMap";
import { fetchOrigin } from "#src/services/hostedAssets/fetchOrigin";
import { getHostedAssetLockFilePath } from "#src/services/hostedAssets/getHostedAssetLockFilePath";
import { pruneHuggingFaceRepository } from "#src/services/hostedAssets/huggingFace/pruneHuggingFaceRepository";
import { pruneHostedAssets } from "#src/services/hostedAssets/pruneHostedAssets";
import { readDeployedHostedAssetLocks } from "#src/services/hostedAssets/readDeployedHostedAssetLocks";
import { readHostedAssetLock } from "#src/services/hostedAssets/readHostedAssetLock";
import { readHostedAssetReachableObjects } from "#src/services/hostedAssets/readHostedAssetReachableObjects";
import { CloudflareEnvironment } from "@esposter/db-schema";

// Deletes what a product's scopes hold and no live lock names, at once and with no retention window. The live locks are
// The one on disk and the heads of origin/main and origin/ai/queue, the two branches that deploy, so what a deployed
// Page reads stays. Another branch's head names nothing live: a bot branch carrying an old lock would otherwise keep a
// Superseded version stored for as long as the branch is open. A publish runs it as it finishes, so a superseded
// Version is held only until the lock that replaces it lands on both heads, and the next publish or
// `hosted-assets prune` takes it. A revert of a lock republishes the product from its source
export const pruneHostedAssetProduct = async (product: HostedAssetProduct, isDryRun: boolean): Promise<string> => {
  if (!fetchOrigin()) {
    // A skipped prune deleted nothing, so the exit code tells a chain that runs after it that the prune did not happen
    process.exitCode = 1;
    return `${product.name}: prune skipped, git fetch origin failed`;
  }
  const locks = readDeployedHostedAssetLocks(product, await readHostedAssetLock(getHostedAssetLockFilePath(product)));
  if (product.huggingFaceRepository !== undefined) {
    const count = await pruneHuggingFaceRepository({
      isDryRun,
      liveObjects: locks.flatMap(({ objects }) => Object.values(objects)),
      repository: product.huggingFaceRepository,
      scopes: product.scopes,
    });
    return `${product.name} ${product.huggingFaceRepository}: ${count} unnamed by a live lock, ${isDryRun ? 0 : count} deleted`;
  }
  const bucketClientMap = createHostedAssetBucketClientMap(product.bucket);
  const lines = await Promise.all(
    Object.values(CloudflareEnvironment).map(async (environment) => {
      const bucketClient = bucketClientMap[environment];
      const { objects: liveObjects } = await readHostedAssetReachableObjects(bucketClient, locks, []);
      const { candidateCount, deletedCount, keptCount } = await pruneHostedAssets({
        bucketClient,
        isDryRun,
        liveObjects,
        now: Date.now(),
        retentionMs: 0,
        scopes: product.scopes,
      });
      return `${product.name} ${environment}: ${candidateCount} unnamed by a live lock, ${deletedCount} deleted, ${keptCount} kept by a write since the listing`;
    }),
  );
  return lines.join("\n");
};
