import { authSchema } from "#src/schema/auth/authSchema";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, text } from "drizzle-orm/sqlite-core";

export const sessionsInAuth = sqliteTable(
  "sessions",
  {
    expiresAt: integer({ mode: "timestamp_ms" }).notNull(),
    id: text().primaryKey(),
    ipAddress: text(),
    token: text().notNull().unique(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ userId }) => [
      // A user's active sessions are read by owner, and a user's deletion cascades through it
      createIndex("sessions", [userId]),
    ],
    schema: authSchema,
    scope: { columns: ["userId"] },
  },
);
