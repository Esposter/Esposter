import { authSchema } from "#src/schema/auth/authSchema";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, text, unique } from "drizzle-orm/sqlite-core";

export const accountsInAuth = sqliteTable(
  "accounts",
  {
    accessToken: text(),
    accessTokenExpiresAt: integer({ mode: "timestamp_ms" }),
    accountId: text().notNull(),
    id: text().primaryKey(),
    idToken: text(),
    password: text(),
    providerId: text().notNull(),
    refreshToken: text(),
    refreshTokenExpiresAt: integer({ mode: "timestamp_ms" }),
    scope: text(),
    userId: text()
      .notNull()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ accountId, providerId, userId }) => [
      // A provider's account is one identity: better-auth resolves the owner by this pair and throws once two rows
      // Match it, which stops sign-in for that user until the duplicate is removed by hand
      unique("accounts_providerId_accountId_unique").on(providerId, accountId),
      // A user's accounts are read by owner, and a user's deletion cascades through it
      createIndex("accounts", [userId]),
    ],
    schema: authSchema,
  },
);
