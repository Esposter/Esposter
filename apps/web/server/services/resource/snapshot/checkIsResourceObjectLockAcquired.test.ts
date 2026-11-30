import type { Context } from "#server/trpc/context";
import type { ResourceInResource } from "@esposter/db-schema";

import { checkIsResourceObjectLockAcquired } from "#server/services/resource/snapshot/checkIsResourceObjectLockAcquired";
import { releaseResourceObjectLock } from "#server/services/resource/snapshot/releaseResourceObjectLock";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { resourceObjectLocksInResource, resourcesInResource, ResourceType } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { afterEach, beforeAll, describe, expect, test } from "vitest";

describe(checkIsResourceObjectLockAcquired, () => {
  const firstHolder = "a";
  const secondHolder = "b";
  let db: Context["db"];
  let resource: ResourceInResource;

  beforeAll(async () => {
    const mockContext = await createMockContext();
    db = mockContext.db;
    resource = takeOne(
      await db
        .insert(resourcesInResource)
        .values({ name: "name", resourceType: ResourceType.Webpage, userId: getMockSession().user.id })
        .returning(),
    );
  });

  afterEach(async () => {
    await db.delete(resourceObjectLocksInResource);
  });

  test("refuses a second holder while the first holds the lease, and a release by anyone but the holder changes nothing", async () => {
    expect.hasAssertions();

    await expect(checkIsResourceObjectLockAcquired(db, resource.id, firstHolder)).resolves.toBe(true);
    await expect(checkIsResourceObjectLockAcquired(db, resource.id, secondHolder)).resolves.toBe(false);

    await releaseResourceObjectLock(db, resource.id, secondHolder);

    await expect(checkIsResourceObjectLockAcquired(db, resource.id, secondHolder)).resolves.toBe(false);

    await releaseResourceObjectLock(db, resource.id, firstHolder);

    await expect(checkIsResourceObjectLockAcquired(db, resource.id, secondHolder)).resolves.toBe(true);
  });

  test("takes over a lease whose holder never released it once it has expired, and refuses the expired holder's release", async () => {
    expect.hasAssertions();

    await expect(checkIsResourceObjectLockAcquired(db, resource.id, firstHolder)).resolves.toBe(true);

    await db
      .update(resourceObjectLocksInResource)
      .set({ expiresAt: new Date(0) })
      .where(eq(resourceObjectLocksInResource.resourceId, resource.id));

    await expect(checkIsResourceObjectLockAcquired(db, resource.id, secondHolder)).resolves.toBe(true);

    await releaseResourceObjectLock(db, resource.id, firstHolder);

    await expect(checkIsResourceObjectLockAcquired(db, resource.id, firstHolder)).resolves.toBe(false);
  });
});
