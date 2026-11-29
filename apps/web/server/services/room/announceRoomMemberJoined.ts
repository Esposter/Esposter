import type { MemberRow } from "#shared/models/db/room/MemberRow";
import type { PublicUser, UserEvent, UserStatusInMessage } from "@esposter/db-schema";

import { useRoomObject } from "#server/composables/realtime/useRoomObject";
import { callUserObjects } from "#server/services/realtime/callUserObjects";
import { notifyOnlineRoomMembers } from "#server/services/room/notifyOnlineRoomMembers";
import { getResolvedDisplayName } from "#shared/services/room/getResolvedDisplayName";
import { getDetectedUserStatus, RealtimeEventType } from "@esposter/db-schema";
import { getResultAsync, noop } from "@esposter/shared";

// One joiner's announcement: the room's online members and the joiner's own tabs hear it together, and an online joiner
// Is attached once they have
export const announceRoomMemberJoined = async (
  { deletedAt, displayName, roomId, userId, version }: MemberRow,
  user: PublicUser,
  status: undefined | UserStatusInMessage,
) => {
  const event = {
    data: { deletedAt, displayName: getResolvedDisplayName(displayName, user.name), roomId, user, userId, version },
    type: RealtimeEventType.JoinRoom,
  } satisfies UserEvent;
  await Promise.all([
    notifyOnlineRoomMembers(roomId, event),
    callUserObjects([user.id], (userObject) => userObject.broadcastEvent(event)),
  ]);
  if (!status?.isConnected) return;

  await getResultAsync(() =>
    useRoomObject(roomId).attachMember(user.id, { ...status, status: getDetectedUserStatus(status) }),
  ).match(noop, (error) => {
    console.error("A joined member failed to attach to the room", { error, roomId, userId: user.id });
  });
};
