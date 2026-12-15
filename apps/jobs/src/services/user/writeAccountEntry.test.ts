import type { Database } from "@esposter/db-schema";

import { createMockUserDataArchive } from "#src/services/user/createMockUserDataArchive.test";
import { writeAccountEntry } from "#src/services/user/writeAccountEntry";
import { setupMockDb } from "@esposter/db-mock/vitest";
import { createUser } from "@esposter/db-mock/workers";
import {
  achievementsInAchievement,
  AppNotificationType,
  blocksInSocial,
  bookmarksInApp,
  EmailAchievementName,
  NotificationSeverity,
  notificationsInNotification,
  userAchievementsInAchievement,
  userSettingsInMessage,
  usersInAuth,
  userStatusesInMessage,
} from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { beforeAll, describe, expect, test, vi } from "vitest";

// The account entry as the writer adds it, each row keyed by its column
interface AccountEntry {
  achievements: Row[];
  blocks: Row[];
  bookmarks: Row[];
  notifications: Row[];
  pushSubscriptions: string[];
  settings: Row[];
  signInProviders: string[];
  statuses: Row[];
  user: Row;
}
type Row = Record<string, unknown>;

let mockDb: Database;

vi.mock(import("#src/services/shared/getDb"), () => ({
  getDb() {
    return mockDb;
  },
}));

describe(writeAccountEntry, () => {
  const { getMockDatabase } = setupMockDb();
  const path = "path";
  const title = "title";

  beforeAll(() => {
    mockDb = getMockDatabase().db;
  });

  test("writes the account's rows without their update or delete times, and a creation time only where a row is the person's act", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    const user = takeOne(await mockDb.insert(usersInAuth).values(createUser(userId)).returning());
    await mockDb.insert(usersInAuth).values(createUser(otherUserId));
    const block = takeOne(
      await mockDb.insert(blocksInSocial).values({ blockedId: otherUserId, blockerId: userId }).returning(),
    );
    const bookmark = takeOne(await mockDb.insert(bookmarksInApp).values({ path, title, userId }).returning());
    // The notification, the achievement, the settings and the status are written by the system or are the account's
    // Current state, so their rows carry no creation time
    await mockDb
      .insert(notificationsInNotification)
      .values({ severity: NotificationSeverity.Info, title, type: AppNotificationType.Message, userId });
    const achievement = takeOne(
      await mockDb.insert(achievementsInAchievement).values({ name: EmailAchievementName.EmailMarketer }).returning(),
    );
    await mockDb.insert(userAchievementsInAchievement).values({ achievementId: achievement.id, amount: 1, userId });
    await mockDb.insert(userSettingsInMessage).values({ userId });
    await mockDb.insert(userStatusesInMessage).values({ userId });
    const archive = createMockUserDataArchive();

    await writeAccountEntry(archive, userId);

    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("account.json", expect.anything());

    const [, value] = takeOne(archive.addJsonEntry.mock.calls);
    const account = value as AccountEntry;

    expect(account.user).toStrictEqual({
      biography: user.biography,
      createdAt: user.createdAt,
      email: user.email,
      emailVerified: user.emailVerified,
      id: user.id,
      image: user.image,
      name: user.name,
      storageBytesUsed: user.storageBytesUsed,
      storageTier: user.storageTier,
    });
    expect(account.blocks).toStrictEqual([{ blockedId: otherUserId, blockerId: userId, createdAt: block.createdAt }]);
    expect(account.bookmarks).toStrictEqual([
      { createdAt: bookmark.createdAt, path, resourceId: null, roomId: null, title, userId },
    ]);

    for (const rows of [account.notifications, account.achievements, account.settings, account.statuses]) {
      expect(rows).toHaveLength(1);
      expect(rows[0]).not.toHaveProperty("createdAt");
      expect(rows[0]).not.toHaveProperty("updatedAt");
      expect(rows[0]).not.toHaveProperty("deletedAt");
      expect(rows[0]).not.toHaveProperty("version");
    }
  });

  // A removal leaves its row as a tombstone, and the export writes only the relations that still stand
  test("leaves a removed block out of the export", async () => {
    expect.hasAssertions();

    const userId = v7();
    const otherUserId = v7();
    await mockDb.insert(usersInAuth).values([createUser(userId), createUser(otherUserId)]);
    await mockDb.insert(blocksInSocial).values({ blockedId: otherUserId, blockerId: userId, deletedAt: new Date(0) });
    const archive = createMockUserDataArchive();

    await writeAccountEntry(archive, userId);

    expect(archive.addJsonEntry).toHaveBeenCalledExactlyOnceWith("account.json", expect.anything());

    const [, value] = takeOne(archive.addJsonEntry.mock.calls);

    expect((value as AccountEntry).blocks).toStrictEqual([]);
  });
});
