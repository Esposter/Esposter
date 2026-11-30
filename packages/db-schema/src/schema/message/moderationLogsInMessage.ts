import { AdminActionType } from "#src/models/message/AdminActionType";
import { messageSchema } from "#src/schema/message/messageSchema";
import { createRoomTargetUserColumns } from "#src/services/message/createRoomTargetUserColumns";
import { createEnumColumn } from "#src/services/shared/createEnumColumn";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { integer, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// The moderation audit log: one row per admin action taken in a room, appended and never edited
export const moderationLogsInMessage = sqliteTable(
  "moderationLogs",
  {
    // The moderator who took the action, or the reserved AutoMod id for a word filter.
    // That id is held by no account, so no foreign key can name it.
    // Null once the moderator's account is deleted: the record stays for the room, without naming them.
    actorUserId: text(),
    // Set for a timeout only, in milliseconds
    durationMs: integer(),
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    ...createRoomTargetUserColumns(),
    type: createEnumColumn(AdminActionType).notNull(),
  },
  {
    extraConfig: ({ actorUserId, id, roomId, targetUserId }) => [
      // A room's log pages newest-first on id, which is creation order, and its deletion cascades through it
      createIndex("moderationLogs", [roomId, id]),
      // An archive reads the actions one person took, and the actions taken against them, across every room
      createIndex("moderationLogs", [actorUserId]),
      createIndex("moderationLogs", [targetUserId]),
    ],
    schema: messageSchema,
    scope: { columns: ["roomId"] },
  },
);

export type ModerationLogInMessage = typeof moderationLogsInMessage.$inferSelect;

export const selectModerationLogInMessageSchema = createSelectSchema(moderationLogsInMessage, {
  durationMs: () => z.int().positive(),
  id: () => z.uuidv7(),
  roomId: () => z.uuidv7(),
});
