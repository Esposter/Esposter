import { sessionsInAuth } from "#src/schema/auth/sessionsInAuth";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { notificationSchema } from "#src/schema/notification/notificationSchema";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, text, unique } from "drizzle-orm/sqlite-core";
import { v7 } from "uuid";

// The notification schema rather than messageSchema: a row is per-session and per-user with nothing message-shaped
// About it, and every notification type — a resource operation, a todo reminder — resolves its devices through this
// Table. Filed under the message domain, none of them could reach it without importing that domain.
export const pushSubscriptionsInNotification = sqliteTable(
  "pushSubscriptions",
  {
    auth: text().notNull(),
    endpoint: text().notNull(),
    expirationTime: integer({ mode: "timestamp_ms" }),
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    p256dh: text().notNull(),
    // A subscription belongs to the session that created it, not to the browser that once signed in, so the
    // Cascade is what makes a revoke, a sign-out and an expiry all stop that device's pushes without a cleanup
    // Path of their own — a subscription outliving its session still resolves and still delivers. Losing the row
    // Costs nothing: `usePushSubscription` resubscribes on mount, so the next authenticated load writes it again
    // Under the session actually in use
    sessionId: text()
      .notNull()
      .references(() => sessionsInAuth.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ endpoint, sessionId, userId }) => [
      // Leading on userId so the constraint's own index also serves the lookup every delivery makes — the
      // Devices of a set of recipients. Ordered the other way it only answers "is this endpoint already
      // Registered for this user", and the delivery read falls back to a scan of every subscription in the system
      unique("pushSubscriptions_userId_endpoint_unique").on(userId, endpoint),
      // The cascade reads this column on every session delete, which is every sign-out and every expiry sweep
      createIndex("pushSubscriptions", [sessionId]),
    ],
    schema: notificationSchema,
  },
);

export type PushSubscriptionInNotification = typeof pushSubscriptionsInNotification.$inferSelect;
