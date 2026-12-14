import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeFriendEntries } from "#src/services/user/writeFriendEntries";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import { friendRequestsInSocial, friendsInSocial, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeFriendEntries, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes a person's own friends, leaving out other people's records", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    const receivedUserId = v7();
    const friendUserId = v7();
    await mockDb
      .insert(usersInAuth)
      .values([createUser(userId), createUser(otherUserId), createUser(receivedUserId), createUser(friendUserId)]);

    // A request the person sent, one they received, and a friendship with a fourth account
    const sentRequest = takeOne(
      await mockDb
        .insert(friendRequestsInSocial)
        .values({ id: v7(), receiverId: otherUserId, senderId: userId })
        .returning(),
    );
    await mockDb.insert(friendRequestsInSocial).values({ id: v7(), receiverId: userId, senderId: receivedUserId });
    await mockDb.insert(friendsInSocial).values({ id: v7(), receiverId: userId, senderId: friendUserId });
    const archive = createMockUserDataArchive();

    await writeFriendEntries(archive, userId);

    // Only the request the person sent carries a time, so the request they received and the friendship carry none
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("friends.json", {
      friends: [{ id: friendUserId, name }],
      received: [{ id: receivedUserId, name }],
      sent: [{ createdAt: sentRequest.createdAt, id: otherUserId, name }],
    });
  });

  // A removal leaves its row as a tombstone, and the export writes only the relations that still stand
  test("leaves a removed friendship out of the export", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    await mockDb
      .insert(friendsInSocial)
      .values({ deletedAt: new Date(0), id: v7(), receiverId: userId, senderId: otherUserId });
    const archive = createMockUserDataArchive();

    await writeFriendEntries(archive, userId);

    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("friends.json", {
      friends: [],
      received: [],
      sent: [],
    });
  });
});
