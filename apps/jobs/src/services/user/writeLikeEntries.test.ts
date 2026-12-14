import type { Database } from "@esposter/db-schema";

import { ArchiveLikeKind } from "#src/models/user/ArchiveLikeKind";
import { OBJECT_READ_PAGE_LIMIT } from "#src/services/shared/constants";
import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeLikeEntries } from "#src/services/user/writeLikeEntries";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { clearRoomObjectCalls, createUser, roomObjectCalls, roomObjectReplies } from "@esposter/db-mock/workers";
import { likesInPost, postsInPost, roomsInMessage, usersInAuth, usersToRoomsInMessage } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { z } from "zod";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));
vi.mock(import("#src/services/room/getRoomObject"), () => import("@esposter/db-mock/workers"));

describe(writeLikeEntries, () => {
  const { getMockDatabase } = setupMockDb();
  const description = "description";
  const emojiTag = "emojiTag";
  const messageId = 1;
  const name = "name";
  const title = "title";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  afterEach(() => {
    clearRoomObjectCalls();
  });

  test("writes a person's own likes, leaving out other people's records", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const post = takeOne(await mockDb.insert(postsInPost).values({ description, title, userId }).returning());
    const otherPost = takeOne(
      await mockDb.insert(postsInPost).values({ description, title, userId: otherUserId }).returning(),
    );
    // The person likes the other post, and another person's dislike of the person's own post is not theirs to list
    const like = takeOne(
      await mockDb.insert(likesInPost).values({ postId: otherPost.id, userId, value: 1 }).returning(),
    );
    await mockDb.insert(likesInPost).values({ postId: post.id, userId: otherUserId, value: -1 });

    // The person's reaction in a room they are a member of is the room's row for that emoji on that message
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    await mockDb.insert(usersToRoomsInMessage).values([
      { roomId: room.id, userId },
      { roomId: room.id, userId: otherUserId },
    ]);
    roomObjectReplies.set("exportUserReactions", () => [{ emojiTag, messageId, userIds: [userId, otherUserId] }]);
    const archive = createMockUserDataArchive();

    await writeLikeEntries(archive, userId);

    // A post like carries the time it was made. A reaction carries none: its row is shared by its reactors, so its time
    // Is the first reactor's, not the person's, and the exact shape leaves it out
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("likes.json", [
      { createdAt: like.createdAt, kind: ArchiveLikeKind.Post, targetId: otherPost.id, value: 1 },
      { emojiTag, kind: ArchiveLikeKind.Emoji, roomId: room.id, targetId: messageId },
    ]);
  });

  // A person's reactions in a room are read a page at a time, so a room with more of them than one page comes through
  // Whole
  test("archives every page of a person's reactions in a room, asking each page for the key after the one before it", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    await mockDb.insert(usersToRoomsInMessage).values({ roomId: room.id, userId });
    // The tags are padded so their order is the order the room keys them in
    const reactions = Array.from({ length: OBJECT_READ_PAGE_LIMIT + 1 }, (_value, index) => ({
      emojiTag: `${emojiTag}${String(index).padStart(3, "0")}`,
      messageId,
      userIds: [userId],
    }));
    // The room answers each page as the reactions after the key it is sent, up to the limit
    roomObjectReplies.set("exportUserReactions", (args) => {
      const { after } = z
        .object({ after: z.object({ emojiTag: z.string(), messageId: z.number() }).optional() })
        .parse(args[0]);
      return reactions
        .filter(({ emojiTag: tag }) => after === undefined || tag > after.emojiTag)
        .slice(0, OBJECT_READ_PAGE_LIMIT);
    });
    const archive = createMockUserDataArchive();

    await writeLikeEntries(archive, userId);

    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith(
      "likes.json",
      reactions.map(({ emojiTag: tag }) => ({
        emojiTag: tag,
        kind: ArchiveLikeKind.Emoji,
        roomId: room.id,
        targetId: messageId,
      })),
    );

    const lastKey = { emojiTag: takeOne(reactions, OBJECT_READ_PAGE_LIMIT - 1).emojiTag, messageId };

    expect(roomObjectCalls.filter(({ method }) => method === "exportUserReactions")).toStrictEqual([
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserReactions",
        objectId: room.id,
      },
      {
        args: [{ after: lastKey, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserReactions",
        objectId: room.id,
      },
    ]);
  });
});
