import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeMembershipEntry } from "#src/services/user/writeMembershipEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import {
  roomCategoriesInMessage,
  roomRolesInMessage,
  roomsInMessage,
  usersInAuth,
  usersToRoomRolesInMessage,
  usersToRoomsInMessage,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeMembershipEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the person's memberships in rooms they do not own, with their roles, and no other member's", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    const ownedRoom = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId }).returning());
    const roomRole = takeOne(await mockDb.insert(roomRolesInMessage).values({ name, roomId: room.id }).returning());
    const roomCategory = takeOne(await mockDb.insert(roomCategoriesInMessage).values({ name, userId }).returning());
    const membership = takeOne(
      await mockDb
        .insert(usersToRoomsInMessage)
        .values({ categoryId: roomCategory.id, displayName: name, roomId: room.id, userId })
        .returning(),
    );
    // The other member's row and the person's row in a room they own are not the membership written
    await mockDb.insert(usersToRoomsInMessage).values([
      { roomId: room.id, userId: otherUserId },
      { roomId: ownedRoom.id, userId },
    ]);
    await mockDb.insert(usersToRoomRolesInMessage).values([
      { roleId: roomRole.id, roomId: room.id, userId },
      { roleId: roomRole.id, roomId: room.id, userId: otherUserId },
    ]);
    const archive = createMockUserDataArchive();

    await writeMembershipEntry(archive, userId);

    // The membership keeps the person's own settings, the category they filed it under, the time they joined and the
    // Time they last read the room, and the roles they hold there
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("memberships.json", [
      {
        categoryId: roomCategory.id,
        createdAt: membership.createdAt,
        displayName: membership.displayName,
        isHidden: membership.isHidden,
        lastReadAt: membership.lastReadAt,
        notificationType: membership.notificationType,
        roles: [{ id: roomRole.id, name }],
        roomId: room.id,
      },
    ]);
  });
});
