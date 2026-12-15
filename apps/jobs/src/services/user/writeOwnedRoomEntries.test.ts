import type { Database } from "@esposter/db-schema";

import { getBucket } from "#src/services/storage/getBucket";
import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeOwnedRoomEntries } from "#src/services/user/writeOwnedRoomEntries";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { clearMockBuckets, createUser, disposeMockBuckets, openMockBuckets } from "@esposter/db-mock/workers";
import {
  getRoomBlobPrefix,
  getRoomEmojiBlobName,
  roomEmojisInMessage,
  roomsInMessage,
  RoomType,
  StorageBucket,
  usersInAuth,
  usersToRoomsInMessage,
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

describe(writeOwnedRoomEntries, () => {
  const { getMockDatabase } = setupMockDb();
  const attachmentBytes = new Uint8Array([255]);
  const name = "name";

  beforeAll(async () => {
    mockDb = getMockDatabase().db;
    await openMockBuckets([StorageBucket.MessageAssets, StorageBucket.PublicUserAssets]);
  });

  afterEach(async () => {
    await clearMockBuckets();
  });

  afterAll(async () => {
    await disposeMockBuckets();
  });

  test("writes an owned room's record with its settings, images and emoji, and no other member's record", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ isReadOnly: true, name, userId }).returning());
    await mockDb.insert(usersToRoomsInMessage).values([
      { roomId: room.id, userId },
      { roomId: room.id, userId: otherUserId },
    ]);
    const roomEmoji = takeOne(await mockDb.insert(roomEmojisInMessage).values({ name, roomId: room.id }).returning());
    const messageAssetsBucket = getBucket(StorageBucket.MessageAssets);
    await messageAssetsBucket.put(getRoomEmojiBlobName(room.id, roomEmoji.id), attachmentBytes);
    const publicBucket = getBucket(StorageBucket.PublicUserAssets);
    await publicBucket.put(`${getRoomBlobPrefix(room.id)}ProfileImage`, attachmentBytes);
    const archive = createMockUserDataArchive();

    await writeOwnedRoomEntries(archive, userId);

    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith(`rooms/${room.id}/room.json`, {
      createdAt: room.createdAt,
      emoji: [{ id: roomEmoji.id, name }],
      id: room.id,
      name,
      settings: {
        allowedMimeCategories: room.allowedMimeCategories,
        isInvitePaused: false,
        isReadOnly: true,
        maxFileSizeBytes: 0,
        slowmodeMs: 0,
      },
      topic: "",
      type: RoomType.Room,
    });
    expect(archive.addEntry.mock.calls.map(([entryName]) => entryName).toSorted()).toStrictEqual(
      [`rooms/${room.id}/emoji/${roomEmoji.id}`, `rooms/${room.id}/images/ProfileImage`].toSorted(),
    );
  });
});
