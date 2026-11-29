import type { Context } from "#server/trpc/context";

import { NO_ROLE_POSITION } from "#server/services/room/rbac/constants";
import { getTopRolePositionByRoomId } from "#server/services/room/rbac/getTopRolePositionByRoomId";

export const getTopRolePosition = async (db: Context["db"], userId: string, roomId: string) =>
  (await getTopRolePositionByRoomId(db, userId, [roomId])).get(roomId) ?? NO_ROLE_POSITION;
