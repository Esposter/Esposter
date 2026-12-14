import type { Database, ResourceInResource } from "@esposter/db-schema";

import { createUser } from "#src/services/message/createUser.test";
import { checkIsResourceObjectLockAcquired } from "#src/services/resource/checkIsResourceObjectLockAcquired";
import { releaseResourceObjectLock } from "#src/services/resource/releaseResourceObjectLock";
import { createMockDb } from "@esposter/db-mock";
import { resourceObjectLocksInResource, resourcesInResource, ResourceType, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { eq } from "drizzle-orm";
import { v7 } from "uuid";
import { afterEach, beforeAll, describe, expect, test } from "vitest";

describe(checkIsResourceObjectLockAcquired, () => {
  const firstHolder = "a";
  const secondHolder = "b";
  const userId = v7();
  let db: Database;
  let resource: ResourceInResource;

  beforeAll(async () => {
    db = (await createMockDb()).db;
    await db.insert(usersInAuth).values(createUser(userId, new Date(0), "name"));
    resource = takeOne(
      await db
        .insert(resourcesInResource)
        .values({ name: "name", resourceType: ResourceType.Webpage, userId })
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
