import type { UndeletableR2Bucket } from "#src/models/storage/UndeletableR2Bucket";
import type { Database, ResourceInResource, UserInAuth } from "@esposter/db-schema";

import { deleteStorageDirectory } from "#src/services/storage/deleteStorageDirectory";
import { resourcesInResource, StorageBucket } from "@esposter/db-schema";
import { eq } from "drizzle-orm";

// Ordered for idempotent retry: blob directory and its storage ledger, then the row LAST. A partial failure leaves
// The row behind as the durable marker that re-drives the whole sequence; the blob delete treats already-gone as
// Success, so replaying is safe. The row's delete cascades to everything the resource owns in the database (its
// Activity trail, its view counters and whatever its type owns), so none of it can outlive the marker
// `onReleased` is handed the owners each wave gives bytes back to as the wave lands, since a purge running on the
// Timer sweep is out of the process their meter subscribes to
export const purgeResource = async (
  db: Database,
  bucket: UndeletableR2Bucket,
  resourceId: ResourceInResource["id"],
  onReleased: (userIds: UserInAuth["id"][]) => Promise<void>,
): Promise<void> => {
  // The ledger's only foreign key is `userId`, so the row deleted below cascades nothing there: without the release the
  // Rows would survive the purge, holding their `countedBytes` against an owner who no longer has the resource.
  // See openspec/specs/resource/storage-quotas/design.md
  //
  // Reported before the row is deleted, wave by wave: a step that fails after a release replays a purge that now frees
  // Nothing, so the owner would never be told the counter moved and every open meter would keep the old figure
  await deleteStorageDirectory(db, bucket, StorageBucket.ResourceAssets, resourceId, onReleased);
  await db.delete(resourcesInResource).where(eq(resourcesInResource.id, resourceId));
};
