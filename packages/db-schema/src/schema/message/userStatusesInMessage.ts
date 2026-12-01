import { UserStatus, userStatusSchema } from "#src/models/user/UserStatus";
import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { messageSchema } from "#src/schema/message/messageSchema";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { createMaxLengthCheckSql } from "#src/services/shared/createMaxLengthCheckSql";
import { STATUS_MESSAGE_MAX_LENGTH } from "#src/services/user/constants";
import { sqliteTable } from "#src/sqliteTable";
import { createNormalizedStringSchema } from "@esposter/shared";
import { check, integer, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { z } from "zod";

export const userStatusesInMessage = sqliteTable(
  "userStatuses",
  {
    expiresAt: integer({ mode: "timestamp_ms" }),
    isConnected: integer({ mode: "boolean" }).notNull().default(true),
    message: text().notNull().default(""),
    // This is only used if the user manually sets a status
    status: createEnumColumn(UserStatus),
    userId: text()
      .primaryKey()
      .references(() => usersInAuth.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ message }) => [
      check("userStatuses_message_length_check", createMaxLengthCheckSql(message, STATUS_MESSAGE_MAX_LENGTH)),
    ],
    schema: messageSchema,
  },
);

export type UserStatusInMessage = typeof userStatusesInMessage.$inferSelect;

export const selectUserStatusInMessageSchema = createSelectSchema(userStatusesInMessage, {
  // The wire carries ISO dates, so the expiry is read back into a date
  expiresAt: () => z.coerce.date(),
  message: (schema) => createNormalizedStringSchema(STATUS_MESSAGE_MAX_LENGTH, schema),
  /* oxlint-disable-next-line selector-ban/no-restricted-syntax -- limit: drizzle takes an object refinement as it is,
     so the status column's own nullable is written here */
  status: userStatusSchema.nullable(),
});
