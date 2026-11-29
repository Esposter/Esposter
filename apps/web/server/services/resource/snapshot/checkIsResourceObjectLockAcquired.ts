import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { RESOURCE_OBJECT_LEASE_MS } from "#server/services/resource/constants";
import { resourceObjectLocksInResource } from "@esposter/db-schema";
import { lt } from "drizzle-orm";

// Takes the lease that one request holds over a resource's stored objects while it writes or collects them. The lease
// Is a row, replaced only once it has expired, so a holder that never releases frees the resource when its lease
// Runs out. The release names the holder, so a request never releases a lease that expired and was taken over by
// Another
export const checkIsResourceObjectLockAcquired = async (
  db: Context["db"],
  resourceId: ResourceInResource["id"],
  holder: string,
): Promise<boolean> => {
  const now = Date.now();
  const [lease] = await db
    .insert(resourceObjectLocksInResource)
    .values({ expiresAt: new Date(now + RESOURCE_OBJECT_LEASE_MS), holder, resourceId })
    .onConflictDoUpdate({
      set: { expiresAt: new Date(now + RESOURCE_OBJECT_LEASE_MS), holder, updatedAt: new Date(now) },
      setWhere: lt(resourceObjectLocksInResource.expiresAt, new Date(now)),
      target: resourceObjectLocksInResource.resourceId,
    })
    .returning({ holder: resourceObjectLocksInResource.holder });
  return lease?.holder === holder;
};
