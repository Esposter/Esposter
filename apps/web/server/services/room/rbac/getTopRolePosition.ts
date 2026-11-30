import type { Context } from "#server/trpc/context";

import { getTopRolePositionByRoomId } from "#server/services/room/rbac/getTopRolePositionByRoomId";
import { NO_ROLE_POSITION } from "#shared/services/room/rbac/constants";

export const getTopRolePosition = async (db: Context["db"], userId: string, roomId: string) =>
  (await getTopRolePositionByRoomId(db, userId, [roomId])).get(roomId) ?? NO_ROLE_POSITION;
