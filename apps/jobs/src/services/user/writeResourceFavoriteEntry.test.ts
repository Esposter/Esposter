import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { createResourceOwnedByOtherUser } from "#src/services/user/createResourceOwnedByOtherUser.test";
import { writeResourceFavoriteEntry } from "#src/services/user/writeResourceFavoriteEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { resourceFavoritesInResource } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeResourceFavoriteEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the person's own favorites of a resource, and no other person's", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    const resource = await createResourceOwnedByOtherUser(mockDb, name, userId, otherUserId);
    const resourceFavorite = takeOne(
      await mockDb.insert(resourceFavoritesInResource).values({ resourceId: resource.id, userId }).returning(),
    );
    await mockDb.insert(resourceFavoritesInResource).values({ resourceId: resource.id, userId: otherUserId });
    const archive = createMockUserDataArchive();

    await writeResourceFavoriteEntry(archive, userId);

    // A favorite carries the time it was starred
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("favorites.json", [
      { createdAt: resourceFavorite.createdAt, resourceId: resource.id },
    ]);
  });
});
