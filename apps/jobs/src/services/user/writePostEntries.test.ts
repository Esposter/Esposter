import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writePostEntries } from "#src/services/user/writePostEntries";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import { postsInPost, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writePostEntries, () => {
  const { getMockDatabase } = setupMockDb();
  const description = "description";
  const title = "title";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes a person's own posts, leaving out other people's counts", async () => {
    expect.hasAssertions();

    const userId = v7();
    await mockDb.insert(usersInAuth).values(createUser(userId));
    const post = takeOne(await mockDb.insert(postsInPost).values({ description, title, userId }).returning());
    const archive = createMockUserDataArchive();

    await writePostEntries(archive, userId);

    // A post is written as its text, its placement and the time it was written, and no like or comment counts
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith(`posts/${post.id}.json`, {
      createdAt: post.createdAt,
      depth: 0,
      description,
      id: post.id,
      parentId: null,
      title,
    });
  });
});
