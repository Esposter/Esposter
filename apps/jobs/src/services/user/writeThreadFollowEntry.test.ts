import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { createRoomOwnedByOtherUser } from "#src/services/user/createRoomOwnedByOtherUser.test";
import { writeThreadFollowEntry } from "#src/services/user/writeThreadFollowEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { threadFollowsInMessage } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeThreadFollowEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";
  const threadRootId = 1;

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the person's own thread decisions, an unfollow included, and no other person's", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    const room = await createRoomOwnedByOtherUser(mockDb, name, userId, otherUserId);
    // The person's unfollow is a decision they made, so its row stays; the other person's follow of the same thread is
    // Not theirs
    const threadFollow = takeOne(
      await mockDb
        .insert(threadFollowsInMessage)
        .values({ isUnfollowed: true, roomId: room.id, threadRootId, userId })
        .returning(),
    );
    await mockDb
      .insert(threadFollowsInMessage)
      .values({ isUnfollowed: false, roomId: room.id, threadRootId, userId: otherUserId });
    const archive = createMockUserDataArchive();

    await writeThreadFollowEntry(archive, userId);

    // A follow carries the time of the person's first decision about the thread
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("follows.json", [
      { createdAt: threadFollow.createdAt, isUnfollowed: true, roomId: room.id, threadRootId },
    ]);
  });
});
