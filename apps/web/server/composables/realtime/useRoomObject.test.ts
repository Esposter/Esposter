import type { RoomObjectCall } from "#server/composables/realtime/roomObjectCalls.test";
import type { useRoomObject as useRealRoomObject } from "#server/composables/realtime/useRoomObject";

import { createObjectStubDouble } from "#server/composables/realtime/createObjectStubDouble.test";
import { roomObjectCalls } from "#server/composables/realtime/roomObjectCalls.test";
import { roomObjectFailures } from "#server/composables/realtime/roomObjectFailures.test";
import { roomObjectReplies } from "#server/composables/realtime/roomObjectReplies.test";
import { describe } from "vitest";

// The room's stub answers each call the way the room's `invoke` does. The double holds no state, so it reads and writes
// No topic: its read and write sets are empty, and the room's own topics are checked by the realtime suites
export const useRoomObject = (roomId: string): ReturnType<typeof useRealRoomObject> =>
  createObjectStubDouble<ReturnType<typeof useRealRoomObject>, RoomObjectCall>(
    roomObjectCalls,
    (method, args) => ({ args, method, roomId }),
    (method, args) => {
      const failure = roomObjectFailures.get(method);
      if (failure) return Promise.reject(failure);
      return Promise.resolve({ readSet: [], result: roomObjectReplies.get(method)?.(...args), writeSet: [] });
    },
  );

describe.todo("useRoomObject");
