import type { Database, ResourceInResource } from "@esposter/db-schema";

import { resourceObjectLocksInResource } from "@esposter/db-schema";
import { and, eq } from "drizzle-orm";

export const releaseResourceObjectLock = async (
  db: Database,
  resourceId: ResourceInResource["id"],
  holder: string,
): Promise<void> => {
  await db
    .delete(resourceObjectLocksInResource)
    .where(
      and(eq(resourceObjectLocksInResource.resourceId, resourceId), eq(resourceObjectLocksInResource.holder, holder)),
    );
};
