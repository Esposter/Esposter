import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeSearchHistoryEntry } from "#src/services/user/writeSearchHistoryEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import { roomsInMessage, searchHistoriesInMessage, usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeSearchHistoryEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const message = "a";
  const name = "name";
  const otherMessage = "b";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the person's own search queries with their filters, and no other person's", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    const room = takeOne(await mockDb.insert(roomsInMessage).values({ name, userId: otherUserId }).returning());
    const searchHistory = takeOne(
      await mockDb.insert(searchHistoriesInMessage).values({ query: message, roomId: room.id, userId }).returning(),
    );
    await mockDb.insert(searchHistoriesInMessage).values({ query: otherMessage, roomId: room.id, userId: otherUserId });
    const archive = createMockUserDataArchive();

    await writeSearchHistoryEntry(archive, userId);

    // A search carries the time it ran
    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("searches.json", [
      { createdAt: searchHistory.createdAt, filters: [], query: message, roomId: room.id },
    ]);
  });
});
