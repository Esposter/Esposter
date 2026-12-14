import type { useUserObject } from "#server/composables/realtime/useUserObject";
import type { Database, UserObjectRpc } from "@esposter/db-schema";

import { roomObjectReplies } from "#server/composables/realtime/roomObjectReplies.test";
import { createRoomMessage } from "#server/services/message/createRoomMessage.test";
import { readMySentMessages } from "#server/services/message/readMySentMessages";
import { setupMockDb } from "@esposter/db-mock/vitest";
import {
  encodePageCursor,
  roomsInMessage,
  START_PAGE_CURSOR,
  usersInAuth,
  usersToRoomsInMessage,
} from "@esposter/db-schema";
import { eq } from "drizzle-orm";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

// The sender's index is the user's object and each room's messages are that room's object, so both are faked. The rooms
// The page names are real rows, read for the room each message came from
const { userObject } = vi.hoisted(() => ({
  userObject: { readSentMessages: vi.fn<UserObjectRpc["readSentMessages"]>() },
}));
vi.mock(
  import("#server/composables/realtime/useRoomObject"),
  () => import("#server/composables/realtime/useRoomObject.test"),
);
vi.mock(import("#server/composables/realtime/useUserObject"), () => ({
  useUserObject: () => userObject as unknown as ReturnType<typeof useUserObject>,
}));

describe(readMySentMessages, () => {
  const userId = v7();
  const roomId = v7();
  const otherRoomId = v7();
  const createdAt = new Date(0);
  const memberships = [
    { roomId, userId },
    { roomId: otherRoomId, userId },
  ];

  const { getMockDatabase } = setupMockDb();
  let db: Database;

  beforeAll(() => {
    db = getMockDatabase().db;
  });

  const insertUserAndRooms = async () => {
    await db.insert(usersInAuth).values({ email: "email", emailVerified: false, id: userId, name: "name" });
    await db.insert(roomsInMessage).values([
      { id: roomId, name: "name", userId },
      { id: otherRoomId, name: "name", userId },
    ]);
    await db.insert(usersToRoomsInMessage).values(memberships);
  };

  test("pages the sender's index newest first, asking one past the limit, and continues from the last entry kept", async () => {
    expect.hasAssertions();

    await insertUserAndRooms();
    const messages = [createRoomMessage({ id: 1, userId }), createRoomMessage({ id: 2, userId })];
    userObject.readSentMessages.mockResolvedValue([
      { createdAt, messageId: 1, roomId, version: 0 },
      { createdAt, messageId: 2, roomId: otherRoomId, version: 0 },
      { createdAt, messageId: 3, roomId, version: 0 },
    ]);
    roomObjectReplies.set("readMessagesByIds", (ids) => messages.filter(({ id }) => (ids as number[]).includes(id)));

    const { items, nextCursor } = await readMySentMessages({ cursor: START_PAGE_CURSOR, limit: 2 }, db, userId);

    expect(userObject.readSentMessages).toHaveBeenCalledExactlyOnceWith({
      cursor: { isBackward: false, values: [] },
      limit: 3,
    });
    // The index's order is the page's, even where the rooms alternate
    expect(items.map(({ message, room }) => [message.id, room.id])).toStrictEqual([
      [1, roomId],
      [2, otherRoomId],
    ]);
    expect(nextCursor).toBe(encodePageCursor({ isBackward: false, values: [0, otherRoomId, 2] }));
  });

  // A message its room no longer holds is deleted, so the page is shorter by that one and no later entry takes its
  // Place
  test("leaves out a sent message its room no longer holds, with nothing taken in its place", async () => {
    expect.hasAssertions();

    await insertUserAndRooms();
    userObject.readSentMessages.mockResolvedValue([
      { createdAt, messageId: 1, roomId, version: 0 },
      { createdAt, messageId: 2, roomId, version: 0 },
    ]);
    roomObjectReplies.set("readMessagesByIds", () => [createRoomMessage({ id: 1, userId })]);

    const { items, nextCursor } = await readMySentMessages({ cursor: START_PAGE_CURSOR, limit: 2 }, db, userId);

    expect(nextCursor).toBe("");
    expect(items.map(({ message }) => message.id)).toStrictEqual([1]);
  });

  // Every message of a page can be gone, so the cursor names the index's last entry, and the next page still starts
  // Past it
  test("names the index's last entry as the cursor, even when none of the page's messages survived", async () => {
    expect.hasAssertions();

    await insertUserAndRooms();
    userObject.readSentMessages.mockResolvedValue([
      { createdAt, messageId: 1, roomId, version: 0 },
      { createdAt, messageId: 2, roomId, version: 0 },
    ]);
    roomObjectReplies.set("readMessagesByIds", () => []);

    const { items, nextCursor } = await readMySentMessages({ cursor: START_PAGE_CURSOR, limit: 1 }, db, userId);

    expect(items).toStrictEqual([]);
    expect(nextCursor).toBe(encodePageCursor({ isBackward: false, values: [0, roomId, 1] }));
  });

  // A room the caller has left keeps its messages in the sender's index, but its row is not theirs to show
  test("leaves out the sent messages of a room the caller has left", async () => {
    expect.hasAssertions();

    await insertUserAndRooms();
    await db.delete(usersToRoomsInMessage).where(eq(usersToRoomsInMessage.roomId, otherRoomId));
    userObject.readSentMessages.mockResolvedValue([
      { createdAt, messageId: 1, roomId: otherRoomId, version: 0 },
      { createdAt, messageId: 2, roomId, version: 0 },
    ]);
    roomObjectReplies.set("readMessagesByIds", (ids) =>
      (ids as number[]).map((id) => createRoomMessage({ id, userId })),
    );

    const { items } = await readMySentMessages({ cursor: START_PAGE_CURSOR, limit: 2 }, db, userId);

    expect(items.map(({ message, room }) => [message.id, room.id])).toStrictEqual([[2, roomId]]);
  });
});
