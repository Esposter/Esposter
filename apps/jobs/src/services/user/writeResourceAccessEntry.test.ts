import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeResourceAccessEntry } from "#src/services/user/writeResourceAccessEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import { resourceAccessesInResource, resourcesInResource, ResourceType, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeResourceAccessEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the person's own accesses of a resource, and no other person's", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const resource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId: otherUserId })
        .returning(),
    );
    const resourceAccess = takeOne(
      await mockDb.insert(resourceAccessesInResource).values({ resourceId: resource.id, userId }).returning(),
    );
    await mockDb.insert(resourceAccessesInResource).values({ resourceId: resource.id, userId: otherUserId });
    const archive = createMockUserDataArchive();

    await writeResourceAccessEntry(archive, userId);

    // An access carries the time it was first opened, as the row stores it beside the time it was last opened
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("accesses.json", [
      { accessedAt: resourceAccess.accessedAt, createdAt: resourceAccess.createdAt, resourceId: resource.id },
    ]);
  });
});
