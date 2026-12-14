import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeModerationActionEntry } from "#src/services/user/writeModerationActionEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import { AdminActionType, moderationLogsInMessage, roomsInMessage, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeModerationActionEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the moderation actions the person took in rooms they own, and no other moderator's", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const ownedRoom = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId }).returning());
    const otherRoom = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());

    // The action the person took in the room they own, at a fixed time, beside another moderator's action there against
    // The person, and one the person took in a room they do not own
    const actionTime = new Date(
      Temporal.Duration.from({ hours: 1, milliseconds: 3, seconds: 2 }).total("milliseconds"),
    );
    await mockDb.insert(moderationLogsInMessage).values([
      {
        actorUserId: userId,
        createdAt: actionTime,
        roomId: ownedRoom.id,
        targetUserId: otherUserId,
        type: AdminActionType.Warn,
      },
      { actorUserId: otherUserId, roomId: ownedRoom.id, targetUserId: userId, type: AdminActionType.Warn },
      { actorUserId: userId, roomId: otherRoom.id, targetUserId: otherUserId, type: AdminActionType.Warn },
    ]);
    const archive = createMockUserDataArchive();

    await writeModerationActionEntry(archive, userId);

    // The action is written with its type, time and the id it was taken against, and no content of the target's
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("moderation-actions.json", [
      { roomId: ownedRoom.id, targetUserId: otherUserId, time: actionTime, type: AdminActionType.Warn },
    ]);
  });
});
