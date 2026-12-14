import type { Database, RoomMessage } from "@esposter/db-schema";

import { OBJECT_READ_PAGE_LIMIT } from "#src/services/shared/constants";
import { createRoomMessage } from "#src/services/shared/createRoomMessage.test";
import { getBucket } from "#src/services/storage/getBucket";
import { buildUserDataArchive } from "#src/services/user/buildUserDataArchive";
import { getContentBlobName, getFileBlobNames, writeJsonBlob } from "@esposter/db";
import { createMockDb } from "@esposter/db-mock";
import {
  clearMockBuckets,
  clearRoomObjectCalls,
  createUser,
  disposeMockBuckets,
  openMockBuckets,
  roomObjectCalls,
  roomObjectReplies,
} from "@esposter/db-mock/workers";
import {
  getResourceFileBlobName,
  getSaveBlobName,
  getUserProfileImageBlobName,
  resourcesInResource,
  ResourceType,
  resourceWorkingAssetsInResource,
  roomsInMessage,
  StorageBucket,
  usersInAuth,
  usersToRoomsInMessage,
} from "@esposter/db-schema";
import { jsonDateParse, takeOne } from "@esposter/shared";
import { strFromU8, unzipSync } from "fflate";
import { v7 } from "uuid";
import { afterAll, afterEach, assert, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";

let mockDb: Database;
// The person and one other user, inserted for the tests that read the person's rows beside someone else's
const insertUserPair = async () => {
  const userId = v7();
  const otherUserId = v7();
  await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
  return { otherUserId, userId };
};

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));
vi.mock(import("#src/services/storage/getBucket"), () => import("@esposter/db-mock/workers"));
vi.mock(import("#src/services/room/getRoomObject"), () => import("@esposter/db-mock/workers"));

const readArchiveEntries = async (blobName: string) => {
  const archiveBucket = getBucket(StorageBucket.UserAssets);
  const archiveObject = await archiveBucket.get(blobName);
  assert.exists(archiveObject);
  return unzipSync(new Uint8Array(await archiveObject.arrayBuffer()));
};
const getEntryText = (entries: ReturnType<typeof unzipSync>, entryName: string) => {
  const entry = entries[entryName];
  assert.exists(entry);
  return strFromU8(entry);
};
const joinRoom = (roomId: string, ...userIds: string[]) =>
  mockDb.insert(usersToRoomsInMessage).values(userIds.map((userId) => ({ roomId, userId })));

describe(buildUserDataArchive, () => {
  let resetMockDb: () => Promise<void>;
  const attachmentBytes = new Uint8Array([255]);
  const content = JSON.stringify({});
  const filename = "filename";
  const message = "a";
  const messageId = 1;
  const name = "name";
  const file = {
    filename,
    hasThumbnail: false,
    id: v7(),
    isSpoiler: false,
    mimetype: "mimetype",
    size: attachmentBytes.length,
  };

  beforeAll(async () => {
    const mockDatabase = await createMockDb();
    mockDb = mockDatabase.db;
    resetMockDb = mockDatabase.reset;
    await openMockBuckets([
      StorageBucket.ClickerAssets,
      StorageBucket.GenshinAssets,
      StorageBucket.MessageAssets,
      StorageBucket.PublicUserAssets,
      StorageBucket.ResourceAssets,
      StorageBucket.UserAssets,
    ]);
  });

  // A room the person is in is asked for their reactions and messages on every build, and a room with none answers
  // Empty, so a test scripts only the answer it reads
  beforeEach(() => {
    roomObjectReplies.set("exportUserMessages", () => []);
    roomObjectReplies.set("exportUserReactions", () => []);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await clearMockBuckets();
    clearRoomObjectCalls();
    await resetMockDb();
  });

  afterAll(async () => {
    await disposeMockBuckets();
  });

  const seedAttachment = async (blobName: string) => {
    const bucket = getBucket(StorageBucket.MessageAssets);
    await bucket.put(blobName, attachmentBytes);
  };

  test("unzips to the entries the design lists, asking only the rooms the person is in for their own messages", async () => {
    expect.hasAssertions();

    const { otherUserId, userId } = await insertUserPair();
    const blobName = `${v7()}.zip`;

    // A room the person is a member of, with their message and its attachment
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    await joinRoom(room.id, userId, otherUserId);
    roomObjectReplies.set("exportUserMessages", () => [
      createRoomMessage({ files: [file], id: messageId, message, userId }),
    ]);
    const fileBlobNames = getFileBlobNames(room.id, file.id, file.filename);
    await seedAttachment(fileBlobNames.blobName);

    // A room the person has left, which the archive does not ask
    await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId });

    // The account's own stores: a save, a profile image, and an owned resource with a working copy and asset
    const savesBucket = getBucket(StorageBucket.GenshinAssets);
    await writeJsonBlob(savesBucket, getSaveBlobName(userId), content);
    const publicBucket = getBucket(StorageBucket.PublicUserAssets);
    await publicBucket.put(getUserProfileImageBlobName(userId), attachmentBytes);
    const resource = takeOne(
      await mockDb
        .insert(resourcesInResource)
        .values({ name, resourceType: ResourceType.Blueprint, userId })
        .returning(),
    );
    const resourceBucket = getBucket(StorageBucket.ResourceAssets);
    await writeJsonBlob(resourceBucket, getContentBlobName(resource.id), content);
    const assetHash = "0".repeat(64);
    await mockDb.insert(resourceWorkingAssetsInResource).values({ assetHash, resourceId: resource.id });
    const resourceFileBlobName = getResourceFileBlobName(resource.id, assetHash);
    await resourceBucket.put(resourceFileBlobName, attachmentBytes);

    await buildUserDataArchive(userId, blobName);
    const entries = await readArchiveEntries(blobName);

    // The room the person is in is asked for their reactions, then for their messages twice: once to write them, and
    // Once more to write their attachments. The room they left is never asked
    expect(roomObjectCalls).toStrictEqual([
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserReactions",
        objectId: room.id,
      },
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserMessages",
        objectId: room.id,
      },
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserMessages",
        objectId: room.id,
      },
    ]);
    expect(Object.keys(entries).toSorted()).toStrictEqual(
      [
        "account.json",
        "accesses.json",
        "calls.json",
        "favorites.json",
        "follows.json",
        "friends.json",
        "images/ProfileImage",
        "memberships.json",
        "likes.json",
        "moderation-actions.json",
        "moderation.json",
        `resources/${resource.id}/content.json`,
        `resources/${resource.id}/files/${assetHash}`,
        `resources/${resource.id}/resource.json`,
        `rooms/${room.id}/files/${file.id}/${file.filename}`,
        `rooms/${room.id}/messages.json`,
        "saves/genshin/save.json",
        "searches.json",
      ].toSorted(),
    );

    const messagesText = getEntryText(entries, `rooms/${room.id}/messages.json`);
    const messages = jsonDateParse<RoomMessage[]>(messagesText);

    expect(messages.map(({ message: text }) => text)).toStrictEqual([message]);
  });

  // A room's messages are read a page at a time, so a history longer than one page must come through whole and in order
  test("archives every page of a room's messages in order, asking each page for the ids after the one before it", async () => {
    expect.hasAssertions();

    const { otherUserId, userId } = await insertUserPair();
    const blobName = `${v7()}.zip`;
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    await joinRoom(room.id, userId, otherUserId);
    const pagedMessages = Array.from({ length: OBJECT_READ_PAGE_LIMIT + 1 }, (_value, index) => `${message}${index}`);
    // The room's ids run from one, so a page's last id is its size. The room answers each page as the ids after the
    // Cursor it is sent, up to the limit
    const pagedRoomMessages = pagedMessages.map((pagedMessage, index) =>
      createRoomMessage({ id: index + 1, message: pagedMessage, userId }),
    );
    roomObjectReplies.set("exportUserMessages", (args) => {
      const { after } = z.object({ after: z.number().optional() }).parse(args[0]);
      return pagedRoomMessages.filter(({ id }) => after === undefined || id > after).slice(0, OBJECT_READ_PAGE_LIMIT);
    });

    await buildUserDataArchive(userId, blobName);
    const entries = await readArchiveEntries(blobName);
    const messagesText = getEntryText(entries, `rooms/${room.id}/messages.json`);
    const messages = jsonDateParse<RoomMessage[]>(messagesText);

    // The reactions are asked first, then the messages are read in two pages, the first from no cursor and the second
    // From the last id of the first, and the attachments are read through the same two pages again
    expect(roomObjectCalls).toStrictEqual([
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserReactions",
        objectId: room.id,
      },
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserMessages",
        objectId: room.id,
      },
      {
        args: [{ after: OBJECT_READ_PAGE_LIMIT, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserMessages",
        objectId: room.id,
      },
      {
        args: [{ after: undefined, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserMessages",
        objectId: room.id,
      },
      {
        args: [{ after: OBJECT_READ_PAGE_LIMIT, limit: OBJECT_READ_PAGE_LIMIT, userId }],
        method: "exportUserMessages",
        objectId: room.id,
      },
    ]);
    expect(messages.map(({ message: text }) => text)).toStrictEqual(pagedMessages);
  });

  test("streams an attachment's bytes into the archive, under its room and its file", async () => {
    expect.hasAssertions();

    const userId = v7();
    const blobName = `${v7()}.zip`;
    await mockDb.insert(usersInAuth).values(createUser(userId));
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId }).returning());
    await mockDb.insert(usersToRoomsInMessage).values({ roomId: room.id, userId });
    const attachmentBlobName = getFileBlobNames(room.id, file.id, file.filename).blobName;
    roomObjectReplies.set("exportUserMessages", () => [
      createRoomMessage({ files: [file], id: messageId, message, userId }),
    ]);
    await seedAttachment(attachmentBlobName);

    await buildUserDataArchive(userId, blobName);
    const entries = await readArchiveEntries(blobName);

    expect(entries[`rooms/${room.id}/files/${file.id}/${filename}`]).toStrictEqual(attachmentBytes);
  });
});
