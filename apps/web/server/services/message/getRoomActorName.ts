import type { Context } from "#server/trpc/context";

import { getRoomDisplayNameMap } from "#server/services/message/getRoomDisplayNameMap";

// The room display name of an acting user, as a system message names them, falling back to the account name.
export const getRoomActorName = async (db: Context["db"], roomId: string, actorUser: { id: string; name: string }) =>
  (await getRoomDisplayNameMap(db, roomId, [actorUser.id])).get(actorUser.id) ?? actorUser.name;
