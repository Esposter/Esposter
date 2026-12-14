import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeModerationEntry } from "#src/services/user/writeModerationEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import {
  AdminActionType,
  moderationLogsInMessage,
  moderationNotesInMessage,
  roomsInMessage,
  usersInAuth,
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

describe(writeModerationEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";
  const note = "note";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the moderation records that name the person as their target, from both tables, and none about other people", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    const recordTime = new Date(Temporal.Duration.from({ minutes: 5 }).total("milliseconds"));
    // The log and note name the person as their target in a room they are not in.
    // A record about the other person is not theirs to read.
    await mockDb.insert(moderationLogsInMessage).values([
      {
        actorUserId: otherUserId,
        createdAt: recordTime,
        roomId: room.id,
        targetUserId: userId,
        type: AdminActionType.Warn,
      },
      { actorUserId: otherUserId, roomId: room.id, targetUserId: otherUserId, type: AdminActionType.Warn },
    ]);
    await mockDb.insert(moderationNotesInMessage).values([
      { actorUserId: otherUserId, createdAt: recordTime, note, roomId: room.id, targetUserId: userId },
      { actorUserId: otherUserId, note, roomId: room.id, targetUserId: otherUserId },
    ]);
    const archive = createMockUserDataArchive();

    await writeModerationEntry(archive, userId);

    // A record carries its actor, its room and the time it was made beside what it did or said, and no update or delete
    // Time
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("moderation.json", {
      logs: [
        {
          actorUserId: otherUserId,
          createdAt: recordTime,
          durationMs: null,
          roomId: room.id,
          targetUserId: userId,
          type: AdminActionType.Warn,
        },
      ],
      notes: [{ actorUserId: otherUserId, createdAt: recordTime, note, roomId: room.id, targetUserId: userId }],
    });
  });
});
