import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { Database, ResourceInResource, UserInAuth } from "@esposter/db-schema";

import { deleteStorageDirectory } from "#src/services/storage/deleteStorageDirectory";
import { resourcesInResource, StorageBucket } from "@esposter/db-schema";
import { eq } from "drizzle-orm";

// Ordered for idempotent retry: blob directory and its storage ledger, then the row LAST. A partial failure leaves
// The row behind as the durable marker that re-drives the whole sequence; the blob delete treats already-gone as
// Success, so replaying is safe. The row's delete cascades to everything the resource owns in the database (its
// Activity trail, its view counters and whatever its type owns), so none of it can outlive the marker
// Returns the owner the release gave bytes back to, since a purge running on the timer sweep is out of the process
// Their meter subscribes to — empty when the resource had no accounted blobs left to free
export const purgeResource = async (
  db: Database,
  bucket: UndeletableR2Bucket,
  resourceId: ResourceInResource["id"],
): Promise<UserInAuth["id"][]> => {
  // The ledger's only foreign key is `userId`, so the row deleted below cascades nothing there: without the release the
  // Rows would survive the purge, holding their `countedBytes` against an owner who no longer has the resource.
  // See openspec/specs/resource/storage-quotas/design.md
  //
  // Last but one, immediately before the row: released bytes are reported back exactly once, and a step that
  // Fails after the release replays a purge that now frees nothing and so tells the caller nobody to notify —
  // The counter has moved and every open meter still shows the old figure. Releasing after the row instead
  // Would spend the marker that re-drives the sequence, and a release that then failed would hold the bytes
  // Against the owner for good
  const releasedUserIds = await deleteStorageDirectory(db, bucket, StorageBucket.ResourceAssets, resourceId);
  await db.delete(resourcesInResource).where(eq(resourcesInResource.id, resourceId));
  return releasedUserIds;
};
