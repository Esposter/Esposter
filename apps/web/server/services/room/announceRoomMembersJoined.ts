import type { Context } from "#server/trpc/context";
import type { PublicUser } from "@esposter/db-schema";

import { announceRoomMemberJoined } from "#server/services/room/announceRoomMemberJoined";
import { inJsonArray } from "@esposter/db";
import { getLiveRowWhere, userStatusesInMessage, usersToRoomsInMessage } from "@esposter/db-schema";
import { and, eq } from "drizzle-orm";

export const announceRoomMembersJoined = async (
  db: Context["db"],
  roomId: string,
  users: PublicUser[],
): Promise<void> => {
  if (users.length === 0) return;

  const userIds = users.map(({ id }) => id);
  const [memberships, statuses] = await Promise.all([
    db
      .select({
        deletedAt: usersToRoomsInMessage.deletedAt,
        displayName: usersToRoomsInMessage.displayName,
        roomId: usersToRoomsInMessage.roomId,
        userId: usersToRoomsInMessage.userId,
        version: usersToRoomsInMessage.version,
      })
      .from(usersToRoomsInMessage)
      .where(
        and(
          eq(usersToRoomsInMessage.roomId, roomId),
          inJsonArray(usersToRoomsInMessage.userId, userIds),
          getLiveRowWhere(usersToRoomsInMessage),
        ),
      ),
    db.select().from(userStatusesInMessage).where(inJsonArray(userStatusesInMessage.userId, userIds)),
  ]);
  for (const user of users) {
    const membership = memberships.find(({ userId }) => userId === user.id);
    // A user who holds no live membership of the room joined nothing, so there is no row to announce
    if (!membership) continue;

    const status = statuses.find(({ userId }) => userId === user.id);
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Each step reads the last: a joiner attached here
       hears the joins */
    await announceRoomMemberJoined(membership, user, status);
  }
};
