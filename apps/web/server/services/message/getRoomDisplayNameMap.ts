import type { Context } from "#server/trpc/context";

import { getRoomMemberJoinCondition } from "#server/services/room/getRoomMemberJoinCondition";
import { inJsonArray } from "@esposter/db";
import { getDisplayNameExpression, usersInAuth, usersToRoomsInMessage } from "@esposter/db-schema";

// The room display name of each user id, for rows that carry a bare user id and no membership of their own.
// Such rows are an audit actor or a moderation note's author.
// A user without a membership in the room falls back to the account name.
export const getRoomDisplayNameMap = async (db: Context["db"], roomId: string, userIds: string[]) => {
  const userIdDisplayNameMap = new Map<string, string>();
  if (userIds.length === 0) return userIdDisplayNameMap;

  const rows = await db
    .select({ displayName: getDisplayNameExpression(usersToRoomsInMessage, usersInAuth), id: usersInAuth.id })
    .from(usersInAuth)
    .leftJoin(usersToRoomsInMessage, getRoomMemberJoinCondition(roomId))
    .where(inJsonArray(usersInAuth.id, [...new Set(userIds)]));
  for (const { displayName, id } of rows) userIdDisplayNameMap.set(id, displayName);
  return userIdDisplayNameMap;
};

// The room display name of an acting user, as a system message names them, falling back to the account name.
export const getRoomActorName = async (db: Context["db"], roomId: string, actorUser: { id: string; name: string }) =>
  (await getRoomDisplayNameMap(db, roomId, [actorUser.id])).get(actorUser.id) ?? actorUser.name;
