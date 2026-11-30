import type { Database } from "@esposter/db-schema";

import { deleteAccountOwnedResources } from "#src/services/account/deleteAccountOwnedResources";
import { setupBlobBucketsSuite } from "#src/services/account/setupBlobBucketsSuite.test";
import { readBlobNames } from "#src/services/storage/readBlobNames.test";
import { seedBlob } from "#src/services/storage/seedBlob.test";
import { getContentBlobName } from "@esposter/db";
import { createMockDb } from "@esposter/db-mock";
import { createUser } from "@esposter/db-mock/workers";
import {
  resourceActivitiesInResource,
  ResourceActivityType,
  resourcesInResource,
  ResourceType,
  StorageBucket,
  usersInAuth,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));
vi.mock(import("#src/services/storage/getBucket"), () => import("@esposter/db-mock/workers"));

describe(deleteAccountOwnedResources, () => {
  const name = "name";

  setupBlobBucketsSuite([StorageBucket.ResourceAssets]);

  beforeAll(async () => {
    mockDb = (await createMockDb()).db;
  });

  afterEach(async () => {
    await mockDb.delete(usersInAuth);
  });

  test("purges an owned resource's directory, activity trail and row, and no other owner's resource", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const ownedResource = takeOne(
      await mockDb.insert(resourcesInResource).values({ name, resourceType: ResourceType.Note, userId }).returning(),
    );
    const otherResource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Note, userId: otherUserId })
        .returning(),
    );
    // The activity trail is the resource's own rows, so they cascade with its row
    await mockDb.insert(resourceActivitiesInResource).values([
      { resourceActivityType: ResourceActivityType.Created, resourceId: ownedResource.id, userId },
      { resourceActivityType: ResourceActivityType.Created, resourceId: otherResource.id, userId: otherUserId },
    ]);
    await seedBlob(StorageBucket.ResourceAssets, getContentBlobName(ownedResource.id));
    await seedBlob(StorageBucket.ResourceAssets, getContentBlobName(otherResource.id));

    await deleteAccountOwnedResources(userId);

    await expect(readBlobNames(StorageBucket.ResourceAssets)).resolves.toStrictEqual([
      getContentBlobName(otherResource.id),
    ]);
    await expect(mockDb.select({ id: resourcesInResource.id }).from(resourcesInResource)).resolves.toStrictEqual([
      { id: otherResource.id },
    ]);
    await expect(
      mockDb.select({ resourceId: resourceActivitiesInResource.resourceId }).from(resourceActivitiesInResource),
    ).resolves.toStrictEqual([{ resourceId: otherResource.id }]);
  });
});
