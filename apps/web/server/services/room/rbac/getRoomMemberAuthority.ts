import type { Context } from "#server/trpc/context";
import type { RoomMemberAuthority } from "#shared/models/room/RoomMemberAuthority";

import { checkIsRoomOwner } from "#server/services/room/rbac/checkIsRoomOwner";
import { getTopRolePosition } from "#server/services/room/rbac/getTopRolePosition";
import { readRoomOwner } from "#server/services/room/rbac/readRoomOwner";

export const getRoomMemberAuthority = async (
  db: Context["db"],
  userId: string,
  roomId: string,
): Promise<RoomMemberAuthority> => {
  const [room, topPosition] = await Promise.all([readRoomOwner(db, roomId), getTopRolePosition(db, userId, roomId)]);
  return { isOwner: checkIsRoomOwner(room, userId), topPosition };
};
