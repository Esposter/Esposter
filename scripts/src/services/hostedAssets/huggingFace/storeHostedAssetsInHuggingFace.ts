import type { HostedAssetRecord } from "#src/models/hostedAssets/HostedAssetRecord";

import { HUGGING_FACE_COMMIT_MAX_BYTES, MAX_CONCURRENT_VERIFY_FETCHES } from "#src/services/hostedAssets/constants";
import { commitHuggingFace } from "#src/services/hostedAssets/huggingFace/commitHuggingFace";
import { listHuggingFacePaths } from "#src/services/hostedAssets/huggingFace/listHuggingFacePaths";
import { toHuggingFaceBatches } from "#src/services/hostedAssets/huggingFace/toHuggingFaceBatches";
import { toHostedAssetLockObject } from "#src/services/hostedAssets/toHostedAssetLockObject";
import { verifyHostedAssetObject } from "#src/services/hostedAssets/verifyHostedAssetObject";
import { settleAll } from "@esposter/shared";
import { getHostedAssetPath, HOSTED_ASSETS_FETCH_TIMEOUT_MS } from "hosted-assets";

// Stores the records a repository lacks, in commits of a bounded size, and returns how many it stored. An object is
// Named by the hash of its bytes, so a path the repository holds is the object and is never written again. Each stored
// Object is then fetched anonymously from the origin and checked against its name and length, so a lock is committed
// Only for objects a reader can fetch. Its bytes are stored as they are, since the repository serves a file unencoded
export const storeHostedAssetsInHuggingFace = async (
  repository: string,
  scopes: readonly string[],
  origin: string,
  records: HostedAssetRecord[],
): Promise<number> => {
  const heldPaths = new Set(await listHuggingFacePaths(repository, scopes));
  const missing = records.filter((record) => !heldPaths.has(getHostedAssetPath(record)));
  // Commits to one branch are ordered, each on the one before, so they run one at a time and a failed one stops
  // The next
  await settleAll(
    toHuggingFaceBatches(missing, HUGGING_FACE_COMMIT_MAX_BYTES).map((batch) => async () => {
      await commitHuggingFace(
        repository,
        `Publish ${batch.length} objects`,
        await Promise.all(
          batch.map(async (record) => ({
            content: new Blob([new Uint8Array(await record.read())]),
            operation: "addOrUpdate" as const,
            path: getHostedAssetPath(record),
          })),
        ),
      );
    }),
    1,
  );
  await settleAll(
    missing.map((record) => async () => {
      await verifyHostedAssetObject(
        origin,
        toHostedAssetLockObject(record),
        record.byteLength,
        HOSTED_ASSETS_FETCH_TIMEOUT_MS,
      );
    }),
    MAX_CONCURRENT_VERIFY_FETCHES,
  );
  return missing.length;
};
