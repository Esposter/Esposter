import { messageSchema } from "#src/schema/message/messageSchema";
import { roomRolesInMessage } from "#src/schema/message/roomRolesInMessage";
import { usersToRoomsInMessage } from "#src/schema/message/usersToRoomsInMessage";
import { createRoomUserColumns } from "#src/services/message/createRoomUserColumns";
import { createIndex } from "#src/services/shared/createIndex";
import { createTombstoneIndex } from "#src/services/tombstone/createTombstoneIndex";
import { sqliteTable } from "#src/sqliteTable";
import { foreignKey, primaryKey, text } from "drizzle-orm/sqlite-core";

export const usersToRoomRolesInMessage = sqliteTable(
  "usersToRoomRoles",
  {
    roleId: text()
      .notNull()
      .references(() => roomRolesInMessage.id, { onDelete: "cascade" }),
    ...createRoomUserColumns(),
  },
  {
    extraConfig: ({ deletedAt, roleId, roomId, userId }) => [
      primaryKey({ columns: [userId, roomId, roleId] }),
      foreignKey({
        columns: [userId, roomId],
        foreignColumns: [usersToRoomsInMessage.userId, usersToRoomsInMessage.roomId],
      }).onDelete("cascade"),
      createIndex("usersToRoomRoles", [roleId]),
      // Serves a room's role rows in the order the top-role query walks them (a window partitioned by userId).
      // It also serves a room filter on its own, since the room column leads it
      createIndex("usersToRoomRoles", [roomId, userId]),
      createTombstoneIndex("usersToRoomRoles", deletedAt),
    ],
    schema: messageSchema,
    scope: { columns: ["roomId", "userId"] },
  },
);

export type UserToRoomRoleInMessage = typeof usersToRoomRolesInMessage.$inferSelect;
