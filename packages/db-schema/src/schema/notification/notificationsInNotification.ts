import { AppNotificationType } from "#src/models/notification/AppNotificationType";
import { NotificationSeverity } from "#src/models/notification/NotificationSeverity";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { notificationSchema } from "#src/schema/notification/notificationSchema";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { createIndex } from "#src/services/shared/createIndex";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { sql } from "drizzle-orm";
import { integer, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// One row per recipient per notification, written by ProcessNotification for every type whose
// AppNotificationTypeChannelMap entry includes the bell. Persisted rather than session-scoped because a push delivered
// While the app was closed has nowhere else to land: the tab that would have held it in memory did not exist.
// The unread badge is a query against these rows, so a push payload never has to carry a count.
//
// The notification schema, not messageSchema, for the same reason the subscriptions table is not in it: a resource
// Operation and a todo reminder are notifications with nothing message-shaped about them.
export const notificationsInNotification = sqliteTable(
  "notifications",
  {
    body: text().notNull().default(""),
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    isRead: integer({ mode: "boolean" }).notNull().default(false),
    // The in-app route the notification opens, and the same path the push payload deep-links to. Empty for a
    // Notification with nowhere to go rather than nullable, so a reader never branches on two kinds of absence
    path: text().notNull().default(""),
    severity: createEnumColumn(NotificationSeverity).notNull(),
    title: text().notNull(),
    type: createEnumColumn(AppNotificationType).notNull(),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    // Every read of this table is one user's own bell, newest first on id, which is creation order.
    // The index carries the order too, so a page is a range scan rather than a scan plus a sort.
    // The retention trim is the one time-range read, so `createdAt` keeps its own index beside it.
    // `createdAt` comes from the metadata columns the `sqliteTable` wrapper adds.
    // Those are outside what extraConfig is handed, so it is named in SQL.
    // The unread total is the second read, and the composite index is the wrong shape for it.
    // It would scan one user's whole history to count the unread rows in it, and that history only grows.
    // Nothing purges a notification once it is read.
    // The partial index is the size of the answer instead, and the answer is what a bell shows.
    // Its predicate is spelled exactly as the query's, so the planner needs no implication proof
    extraConfig: ({ createdAt, deletedAt, id, isRead, userId }) => [
      createIndex("notifications", [userId, sql`${id} DESC`]),
      createIndex("notifications", [userId, sql`${createdAt} DESC`]),
      createIndex("notifications", [userId], { where: sql`${isRead} = 0` }),
      createTombstoneIndex("notifications", deletedAt),
    ],
    schema: notificationSchema,
    scope: { columns: ["userId"] },
  },
);

export type NotificationInNotification = typeof notificationsInNotification.$inferSelect;

export const selectNotificationInNotificationSchema = createSelectSchema(notificationsInNotification, {
  id: () => z.uuidv7(),
});
