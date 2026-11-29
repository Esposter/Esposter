import type { UserToRoomInMessage } from "@esposter/db-schema";

import { getUserObject } from "#src/services/user/getUserObject";
import { getResultAsync, noop } from "@esposter/shared";

// Hands each row to its member's user object, so the member's room list takes the row at the version it carries.
// A failure is logged under the message the caller names, since the erase that sent the row has already landed
export const sendUserToRoomUpdates = async (
  userToRooms: UserToRoomInMessage[],
  roomId: string,
  failureMessage: string,
): Promise<void> => {
  await Promise.all(
    userToRooms.map((userToRoom) =>
      getResultAsync(() => getUserObject(userToRoom.userId).updateUserToRoom(userToRoom)).match(noop, (error) => {
        console.error(failureMessage, { error, roomId, userId: userToRoom.userId });
      }),
    ),
  );
};
