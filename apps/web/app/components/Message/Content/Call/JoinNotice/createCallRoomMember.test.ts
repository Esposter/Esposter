import { createUser } from "#src/services/message/user/createUser.test";
import { useCallStore } from "#src/store/message/room/call/index";
import { useUserStore } from "#src/store/message/user/index";
import { v7 } from "uuid";
import { describe } from "vitest";

// A call room with one member, named as the room names them rather than by the account, which is how the joiner and
// Knocker notices name a person; the suite builds its row from that account
export const createCallRoomMember = () => {
  const roomId = v7();
  const user = createUser();
  const callStore = useCallStore();
  const { callRoomId } = storeToRefs(callStore);
  callRoomId.value = roomId;
  const userStore = useUserStore();
  const { storeRoomMembers } = userStore;
  storeRoomMembers(roomId, [{ ...user, displayName: "displayName" }]);
  return user;
};

describe.todo("createCallRoomMember");
