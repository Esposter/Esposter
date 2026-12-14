import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeResourceEntries } from "#src/services/user/writeResourceEntries";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { clearMockBuckets, createUser, disposeMockBuckets, openMockBuckets } from "@esposter/db-mock/workers";
import {
  resourceLinksInResource,
  ResourceLinkType,
  resourcePublicationsInResource,
  resourcesInResource,
  ResourceType,
  StorageBucket,
  usersInAuth,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));
vi.mock(import("#src/services/storage/getBucket"), () => import("@esposter/db-mock/workers"));

describe(writeResourceEntries, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(async () => {
    mockDb = getMockDatabase().db;
    await openMockBuckets([StorageBucket.ResourceAssets]);
  });

  afterEach(async () => {
    await clearMockBuckets();
  });

  afterAll(async () => {
    await disposeMockBuckets();
  });

  test("writes a published resource's publication metadata, and none for a resource not published", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDb.insert(usersInAuth).values(createUser(userId));
    const publishedResource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    const unpublishedResource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    const resourcePublication = takeOne(
      await mockDb
        .insert(resourcePublicationsInResource)
        .values({ publishedContentVersion: 3, publishVersion: 2, resourceId: publishedResource.id })
        .returning(),
    );
    const archive = createMockUserDataArchive();

    await writeResourceEntries(archive, userId);

    // The publication is the draft version it was taken at, the time it began, which a republish does not move, and the
    // Time it was last published, all as the row stores them
    expect(archive.addJsonEntry).toHaveBeenCalledWith(`resources/${publishedResource.id}/publications.json`, {
      createdAt: resourcePublication.createdAt,
      publishedAt: resourcePublication.publishedAt,
      publishedContentVersion: 3,
      publishVersion: 2,
    });
    expect(archive.addJsonEntry.mock.calls.map(([entryName]) => entryName)).not.toContain(
      `resources/${unpublishedResource.id}/publications.json`,
    );
  });

  test("writes an owned resource's own fields and its creation time, and none of its bookkeeping", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDb.insert(usersInAuth).values(createUser(userId));
    const resource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    const archive = createMockUserDataArchive();

    await writeResourceEntries(archive, userId);

    // The hashes, sizes and revision counters are the store's bookkeeping, and the update and delete times are not the
    // Person's, so the record holds what the person wrote and when it was created
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith(`resources/${resource.id}/resource.json`, {
      createdAt: resource.createdAt,
      id: resource.id,
      name,
      resourceType: ResourceType.Blueprint,
      tags: {},
    });
  });

  test("writes an owned resource's link records as stored, and none for a resource with no links", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDb.insert(usersInAuth).values(createUser(userId));
    const linkingResource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    const linkedResource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    const unlinkedResource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    await mockDb
      .insert(resourceLinksInResource)
      .values({ resourceLinkType: ResourceLinkType.Email, sourceId: linkingResource.id, targetId: linkedResource.id });
    const archive = createMockUserDataArchive();

    await writeResourceEntries(archive, userId);

    // A link holds no token, so nothing is withheld from it, and the record is written as the row stores it
    expect(archive.addJsonEntry).toHaveBeenCalledWith(`resources/${linkingResource.id}/links.json`, [
      { resourceLinkType: ResourceLinkType.Email, sourceId: linkingResource.id, targetId: linkedResource.id },
    ]);
    expect(archive.addJsonEntry.mock.calls.map(([entryName]) => entryName)).not.toContain(
      `resources/${unlinkedResource.id}/links.json`,
    );
  });
});
