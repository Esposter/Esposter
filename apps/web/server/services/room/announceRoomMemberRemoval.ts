import type { RoomMemberRemovalAction } from "#server/models/room/RoomMemberRemovalAction";
import type { Context } from "#server/trpc/context";
import type { UserToRoomInMessage } from "@esposter/db-schema";

import { createSystemRoomMessage } from "#server/services/message/createSystemRoomMessage";
import { announceRoomMemberDeparture } from "#server/services/room/announceRoomMemberDeparture";
import { getResolvedDisplayName } from "#shared/services/room/getResolvedDisplayName";
import { getResultAsync, noop } from "@esposter/shared";

// A removal a member did not choose is still a departure, so it owes the room exactly what a leave does: the
// `leaveRoom` event every other client prunes its member list from, and the line saying who went. Left to each
// Call site, a moderation kick deletes a membership row nobody is told about
export const announceRoomMemberRemoval = async (
  db: Context["db"],
  removedMember: UserToRoomInMessage,
  actorUserId: string,
  action: RoomMemberRemovalAction,
): Promise<void> => {
  const { roomId, userId } = removedMember;
  await announceRoomMemberDeparture(removedMember);
  // Best-effort after the membership delete — the name lookup only exists to word the system message, so a
  // Failure costs the room one line, never the removal that already landed
  await getResultAsync(async () => {
    const removedUser = await db.query.usersInAuth.findFirst({
      columns: { name: true },
      where: { id: { eq: userId } },
    });
    if (removedUser)
      await createSystemRoomMessage(
        roomId,
        actorUserId,
        `${getResolvedDisplayName(removedMember.displayName, removedUser.name)} was ${action} from the room.`,
      ).match(noop, console.error);
  }).match(noop, console.error);
};
