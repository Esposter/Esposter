import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { publishBlobDeletion } from "#server/services/queue/publishBlobDeletion";
import { readBlobUploadedAt } from "#server/services/resource/snapshot/readBlobUploadedAt";
import { withResourceObjectLock } from "#server/services/resource/snapshot/withResourceObjectLock";
import { getBucket } from "#server/services/storage/getBucket";
import { ASSET_DECISION_CLOCK_MARGIN_MS, ASSET_GRACE_MS } from "#shared/services/resource/constants";
import { readReferencedAssetHashes } from "@esposter/db";
import { getResourceFileBlobName, MAX_CONCURRENT_BLOB_COPIES, StorageBucket } from "@esposter/db-schema";
import { noop, settleAll } from "@esposter/shared";

const GRACE_DELAY_SECONDS = Temporal.Duration.from({ milliseconds: ASSET_GRACE_MS }).total("seconds");

// The one release every path takes: an eviction, an unpublish, a file delete and a content write each name the asset
// Hashes they may have just left unreferenced. A candidate is deleted only when no version row and no working-copy row
// Of the resource names it. One still inside the grace window is deleted once that window has passed, so no later
// Release has to name it again. Under the resource's object lease, so a write reserving an asset is either committed
// Before the rows are read or not started until the release has finished
export const releaseResourceAssets = async (
  db: Context["db"],
  resourceId: ResourceInResource["id"],
  candidateHashes: string[],
): Promise<void> => {
  if (candidateHashes.length === 0) return;

  await withResourceObjectLock(db, resourceId, async () => {
    // Taken before the rows are read, so a reference written after the read is dated after this decision and its blob
    // Is kept
    const decidedAt = new Date(Date.now() - ASSET_DECISION_CLOCK_MARGIN_MS);
    const referencedAssetHashes = await readReferencedAssetHashes(db, resourceId);
    const unclaimedHashes = [...new Set(candidateHashes)].filter((hash) => !referencedAssetHashes.has(hash));

    const bucket = getBucket(StorageBucket.ResourceAssets);
    const uploads = await settleAll(
      unclaimedHashes.map((hash) => async () => ({
        hash,
        uploadedAt: await readBlobUploadedAt(bucket, getResourceFileBlobName(resourceId, hash)),
      })),
      MAX_CONCURRENT_BLOB_COPIES,
    );
    const graceUploads = uploads.flatMap(({ hash, uploadedAt }) =>
      uploadedAt !== undefined && Date.now() - uploadedAt.getTime() < ASSET_GRACE_MS ? [{ hash, uploadedAt }] : [],
    );
    const graceHashes = new Set(graceUploads.map(({ hash }) => hash));
    const settledHashes = unclaimedHashes.filter((hash) => !graceHashes.has(hash));
    // Best-effort: nothing here is written, and a failed publish leaves the blob stored and charged until the next
    // Release names it again
    await publishBlobDeletion(
      StorageBucket.ResourceAssets,
      settledHashes.map((hash) => getResourceFileBlobName(resourceId, hash)),
      decidedAt,
    ).match(noop, console.error);
    if (graceUploads.length === 0) return;

    // Decided at the newest upload among them, so the handler drops any blob written after it. Delayed past the window,
    // so every blob here is outside it by the time the deletion is delivered
    const graceDecidedAt = new Date(Math.max(...graceUploads.map(({ uploadedAt }) => uploadedAt.getTime())));
    await publishBlobDeletion(
      StorageBucket.ResourceAssets,
      graceUploads.map(({ hash }) => getResourceFileBlobName(resourceId, hash)),
      graceDecidedAt,
      GRACE_DELAY_SECONDS,
    ).match(noop, console.error);
  });
};
