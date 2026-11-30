import { usersInAuth } from "#src/schema/auth/usersInAuth";
import { messageSchema } from "#src/schema/message/messageSchema";
import { createRoomTargetUserColumns } from "#src/services/message/createRoomTargetUserColumns";
import { createIndex } from "#src/services/shared/createIndex";
import { sqliteTable } from "#src/sqliteTable";
import { text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

// A moderator's private note about a member of one room, visible only to the moderators of that room
export const moderationNotesInMessage = sqliteTable(
  "moderationNotes",
  {
    // The moderator who wrote the note. Null once their account is gone, since the note outlives its author
    actorUserId: text().references(() => usersInAuth.id, { onDelete: "set null" }),
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    note: text().notNull(),
    ...createRoomTargetUserColumns(),
  },
  {
    extraConfig: ({ actorUserId, id, roomId, targetUserId }) => [
      // A target's notes in a room page newest-first on id, which is creation order.
      // Their badge counts the same rows, so the same index serves it.
      createIndex("moderationNotes", [roomId, targetUserId, id]),
      createIndex("moderationNotes", [actorUserId]),
      createIndex("moderationNotes", [targetUserId]),
    ],
    schema: messageSchema,
    scope: { columns: ["roomId"] },
  },
);

export type ModerationNoteInMessage = typeof moderationNotesInMessage.$inferSelect;

export const selectModerationNoteInMessageSchema = createSelectSchema(moderationNotesInMessage, {
  id: () => z.uuidv7(),
  roomId: () => z.uuidv7(),
});
