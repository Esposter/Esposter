import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { resourceObjectLocksInResource } from "@esposter/db-schema";
import { and, eq } from "drizzle-orm";

export const releaseResourceObjectLock = async (
  db: Context["db"],
  resourceId: ResourceInResource["id"],
  holder: string,
): Promise<void> => {
  await db
    .delete(resourceObjectLocksInResource)
    .where(
      and(eq(resourceObjectLocksInResource.resourceId, resourceId), eq(resourceObjectLocksInResource.holder, holder)),
    );
};
