import type { UndeletableR2Bucket } from "@esposter/db";
import type { ResourceInResource } from "@esposter/db-schema";

import { getDb } from "#src/services/shared/getDb";
import { broadcastStorageUsage } from "#src/services/storage/broadcastStorageUsage";
import { purgeResource } from "@esposter/db";

// One resource's purge, with the broadcast to the owners it gave bytes back to as each wave lands. The recycle bin's
// Timer and the account deletion each call it once per resource. The owner's resource list is not published here: the
// Purge's delete names the row's owner scope, and the unit it runs in publishes that when it settles
export const purgeResourceAndBroadcast = (
  bucket: UndeletableR2Bucket,
  { id }: Pick<ResourceInResource, "id">,
): Promise<void> => purgeResource(getDb(), bucket, id, broadcastStorageUsage);
