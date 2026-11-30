import type { Context } from "#server/trpc/context";

import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { createMockCaller } from "#server/trpc/createMockCaller.test";
import { createMockContext } from "#server/trpc/createMockContext.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { createCallerFactory } from "#server/trpc/index";
import { getUncoveredWrites } from "#server/trpc/optimisticWriteCrossCheck.test";
import { notificationRouter } from "#server/trpc/routers/notification";
import { notificationTable } from "#src/services/notification/overlay/constants";
import { getDismissNotificationEntry } from "#src/services/notification/overlay/getDismissNotificationEntry";
import { AppNotificationType, NotificationSeverity, notificationsInNotification } from "@esposter/db-schema";
import { afterEach, beforeAll, describe, expect, test } from "vitest";

// Notifications are written by the notification job, so a test writes the rows it reads
const createNotificationRow = (id: string, userId: string, isRead = false) => ({
  id,
  isRead,
  severity: NotificationSeverity.Info,
  title: "title",
  type: AppNotificationType.Message,
  userId,
});

describe("notificationRouter", () => {
  let mockContext: Context;
  const firstId = "00000000-0000-7000-8000-000000000001";
  const secondId = "00000000-0000-7000-8000-000000000002";
  const thirdId = "00000000-0000-7000-8000-000000000003";

  beforeAll(async () => {
    mockContext = await createMockContext();
  });

  // A signed-in user's caller over the notification rows given, each one read as its flag says
  const createUserCaller = async (rows: { id: string; isRead?: boolean }[]) => {
    const authSession = await createMockAuthSession(mockContext.db);
    await mockContext.db
      .insert(notificationsInNotification)
      .values(rows.map(({ id, isRead }) => createNotificationRow(id, authSession.user.id, isRead)));
    return createMockCaller(notificationRouter, authSession);
  };

  afterEach(async () => {
    await mockContext.db.delete(notificationsInNotification);
  });

  // The dismissal's entry is the one the store issues, and the notification row it names is the one the entry shows
  test("the dismiss entry covers the notification row the dismissal names", async () => {
    expect.hasAssertions();

    await mockContext.db
      .insert(notificationsInNotification)
      .values([createNotificationRow(firstId, getMockSession().user.id)]);
    const { named, uncovered } = await getUncoveredWrites({
      call: (context) => createCallerFactory(notificationRouter)(context).deleteNotification(firstId),
      context: mockContext,
      entry: getDismissNotificationEntry(firstId, new Date(0)),
      path: "deleteNotification",
      tables: [notificationTable],
    });

    expect(named).toHaveLength(1);
    expect(uncovered).toStrictEqual([]);
  });

  test("reads the list to its end newest first, with the unread total on the first page only", async () => {
    expect.hasAssertions();

    const caller = await createUserCaller([{ id: firstId }, { id: secondId, isRead: true }, { id: thirdId }]);
    const firstPage = await caller.readNotifications({ limit: 2 });
    const secondPage = await caller.readNotifications({ cursor: firstPage.nextCursor, limit: 2 });

    expect(firstPage.items.map(({ id }) => id)).toStrictEqual([thirdId, secondId]);
    expect(firstPage.unreadCount).toBe(2);
    expect(secondPage.items.map(({ id }) => id)).toStrictEqual([firstId]);
    expect(secondPage.nextCursor).toBe("");
    expect(secondPage).not.toHaveProperty("unreadCount");
  });

  // A dismissal leaves the row as a tombstone the read returns, so a read that lands later cannot bring it back.
  // The answer names the row it left.
  test("keeps a dismissed notification as a tombstone the read returns, and answers the row with the unread count", async () => {
    expect.hasAssertions();

    const caller = await createUserCaller([{ id: firstId }, { id: secondId }]);
    const { notification, unreadCount } = await caller.deleteNotification(firstId);
    const { items } = await caller.readNotifications({});

    expect(notification.deletedAt).not.toBeNull();
    expect(unreadCount).toBe(1);
    expect(items.map(({ deletedAt, id }) => ({ id, isDismissed: deletedAt instanceof Date }))).toStrictEqual([
      { id: secondId, isDismissed: false },
      { id: firstId, isDismissed: true },
    ]);
  });

  test("dismisses every notification as a tombstone the read returns, and answers a count of zero", async () => {
    expect.hasAssertions();

    const caller = await createUserCaller([{ id: firstId }, { id: secondId, isRead: true }]);

    await expect(caller.deleteNotifications()).resolves.toBe(0);

    const { items } = await caller.readNotifications({});

    expect(items.map(({ deletedAt }) => deletedAt instanceof Date)).toStrictEqual([true, true]);
  });

  test("marks every unread notification read and answers the unread count the update leaves", async () => {
    expect.hasAssertions();

    const caller = await createUserCaller([{ id: firstId }, { id: secondId }]);

    await expect(caller.updateNotificationsReadStatus()).resolves.toBe(0);
    expect((await caller.readNotifications({})).unreadCount).toBe(0);
  });
});
