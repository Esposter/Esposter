import type { RoomInMessage } from "@esposter/db-schema";

import { checkIsRoomOwner } from "#shared/services/room/rbac/checkIsRoomOwner";
import { useRoomStore } from "#src/store/message/room/index";

// Who owns a room in the store, read by the shared check the server also applies
export const checkIsRoomOwnerOf = (roomId: RoomInMessage["id"], userId: string) => {
  const roomStore = useRoomStore();
  const { rooms } = storeToRefs(roomStore);
  return checkIsRoomOwner(
    rooms.value.find(({ id }) => id === roomId),
    userId,
  );
};
