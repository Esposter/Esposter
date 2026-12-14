import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeCallSessionEntry } from "#src/services/user/writeCallSessionEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import { CALL_ID_LENGTH, callSessionsInMessage, roomsInMessage, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeCallSessionEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const name = "name";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the calls the person started, without their join ids, and no other person's call", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    // A room holds one call per thread, so the other person's call is in a room of their own
    const otherRoom = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    const callSession = takeOne(
      await mockDb
        .insert(callSessionsInMessage)
        .values({ id: "a".repeat(CALL_ID_LENGTH), roomId: room.id, userId })
        .returning(),
    );
    await mockDb
      .insert(callSessionsInMessage)
      .values({ id: "b".repeat(CALL_ID_LENGTH), roomId: otherRoom.id, userId: otherUserId });
    const archive = createMockUserDataArchive();

    await writeCallSessionEntry(archive, userId);

    // A call carries the time it started. Its id is the key a knocker presents to join, so the exact shape leaves it
    // Out
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("calls.json", [
      { createdAt: callSession.createdAt, roomId: room.id, threadRootId: 0 },
    ]);
  });
});
