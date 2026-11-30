import { messageSchema } from "#src/schema/message/messageSchema";
import { roomsInMessage } from "#src/schema/message/roomsInMessage";
import {
  ROOM_EMOJI_NAME_CHARSET,
  ROOM_EMOJI_NAME_MAX_LENGTH,
  ROOM_EMOJI_NAME_REGEX,
} from "#src/services/room/constants";
import { createIndex } from "#src/services/shared/createIndex";
import { createNameCheckSql } from "#src/services/shared/createNameCheckSql";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { normalizeString } from "@esposter/shared";
import { sql } from "drizzle-orm";
import { check, text } from "drizzle-orm/sqlite-core";
import { createSelectSchema } from "drizzle-orm/zod";
import { v7 } from "uuid";
import { z } from "zod";

export const roomEmojisInMessage = sqliteTable(
  "roomEmojis",
  {
    id: text()
      .primaryKey()
      .$defaultFn(() => v7()),
    name: text().notNull(),
    roomId: text()
      .notNull()
      .references(() => roomsInMessage.id, { onDelete: "cascade" }),
  },
  {
    extraConfig: ({ deletedAt, name, roomId }) => [
      check("roomEmojis_name_length_check", createNameCheckSql(name, ROOM_EMOJI_NAME_MAX_LENGTH)),
      // SQLite has no regex operator, so GLOB reads the same charset the regex is built from. The value is
      // Non-empty and holds no character outside the set.
      check(
        "roomEmojis_name_charset_check",
        sql`${name} <> '' AND ${name} NOT GLOB ${sql.raw(`'*[^${ROOM_EMOJI_NAME_CHARSET}]*'`)}`,
      ),
      // One shortcode names at most one live emoji in a room, which is what makes `:name:` resolvable at all.
      // A deleted emoji is a tombstone outside the index, so its name is free again for a new emoji.
      createIndex("roomEmojis", [roomId, name], { unique: true, where: sql`${deletedAt} IS NULL` }),
      createTombstoneIndex("roomEmojis", deletedAt),
    ],
    schema: messageSchema,
    scope: { columns: ["roomId"] },
  },
);

export type RoomEmojiInMessage = typeof roomEmojisInMessage.$inferSelect;

export const selectRoomEmojiInMessageSchema = createSelectSchema(roomEmojisInMessage, {
  id: () => z.uuidv7(),
  // Every constraint sits on the one final pipe output rather than layering a second pipe over the name helper:
  // A JSON schema is emitted from the outermost pipe alone, so a nested layer silently drops the length bounds
  name: (schema) =>
    schema
      .transform(normalizeString)
      .pipe(z.string().min(1).max(ROOM_EMOJI_NAME_MAX_LENGTH).regex(ROOM_EMOJI_NAME_REGEX)),
  roomId: () => z.uuidv7(),
});
