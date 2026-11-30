import type { Entry } from "#src/models/shared/overlay/Entry";
import type { UserToRoomInMessage } from "@esposter/db-schema";

import { getMemberRowKey } from "#src/services/message/shared/getMemberRowKey";
import { userToRoomTable } from "#src/services/message/userToRoom/constants";

// The viewer's membership takes the derived value its write states, so it reads at once. The value is the write's own
// Declaration rather than a patch, so getHeldRowEntry's refusal of a moved derived value does not meet it. The
// Composite key names the user, then the room
export const getUserToRoomAssignedEntry =
  (userId: string, roomId: string, assigned: Pick<UserToRoomInMessage, "mentionCount">): Entry =>
  (view) => {
    const userToRoom = view.get(userToRoomTable, getMemberRowKey(userId, roomId));
    if (!userToRoom) return;

    view.set(userToRoomTable, getMemberRowKey(userId, roomId), { ...userToRoom, ...assigned });
  };
