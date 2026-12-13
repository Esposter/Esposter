import type { AuthedContext } from "#server/models/auth/AuthedContext";
import type { ResourceInResource } from "@esposter/db-schema";

import { emitReleasedStorageUsage } from "#server/services/storage/emitReleasedStorageUsage";
import { getBucket } from "#server/services/storage/getBucket";
import { deleteStorageDirectory, inJsonArray } from "@esposter/db";
import { resourcesInResource, StorageBucket } from "@esposter/db-schema";
import { getResultAsync, noop } from "@esposter/shared";

// The compensating cleanup every create rolls back through. A resource that never became durable must leave
// Nothing behind: its blobs under its directory first, and then the row, whose delete cascades to the activity trail
// `createResourceRow` opened. A directory that was removed gives its bytes back, as a purge does. The blobs are guarded
// So a failed cleanup cannot take the row delete or the original error down with it, which would tell the caller a
// Cleanup step failed instead of why the create did
export const deleteCreatedResources = async (ctx: AuthedContext, ids: ResourceInResource["id"][]): Promise<void> => {
  if (ids.length === 0) return;

  await getResultAsync(async () => {
    const bucket = getBucket(StorageBucket.ResourceAssets);
    await Promise.all(
      ids.map(async (id) => {
        const userIds = await deleteStorageDirectory(ctx.db, bucket, StorageBucket.ResourceAssets, id);
        await emitReleasedStorageUsage(ctx.db, userIds);
      }),
    );
  }).match(noop, console.error);
  await ctx.db.delete(resourcesInResource).where(inJsonArray(resourcesInResource.id, ids));
};
