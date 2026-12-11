import type { useRoomObject as useRealRoomObject } from "#server/composables/realtime/useRoomObject";
import type { RoomObjectRpc } from "@esposter/db-schema";

import { createObjectStubDouble } from "#server/composables/realtime/createObjectStubDouble.test";
import { describe, vi } from "vitest";

// Every RPC a room's object was sent, in order, with the room it was sent to. Stands in for the stub, which exists only
// Inside the Worker, so a test asserts what was called rather than what the object then did
export interface RoomObjectCall {
  args: unknown[];
  method: string;
  roomId: string;
}
const roomObjectCallsHolder = vi.hoisted(() => ({ roomObjectCalls: [] as RoomObjectCall[] }));
export const roomObjectCalls = roomObjectCallsHolder.roomObjectCalls;
// A method a test makes refuse, with the error its call rejects with. A method not named here resolves
export const roomObjectFailures = new Map<string, Error>();
// A method a test makes answer with a value, computed from the arguments of the call. A method not named here resolves
export const roomObjectReplies = new Map<string, (...args: unknown[]) => unknown>();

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

// The room object's every RPC as a typed fake a test programs: each contract is listed in full with `satisfies`, so a
// Method added to the interface fails here until it has a fake
export const roomObject = {
  addReaction: vi.fn<RoomObjectRpc["addReaction"]>(),
  attachMember: vi.fn<RoomObjectRpc["attachMember"]>(),
  broadcastEvent: vi.fn<RoomObjectRpc["broadcastEvent"]>(),
  closeSession: vi.fn<RoomObjectRpc["closeSession"]>(),
  createMessage: vi.fn<RoomObjectRpc["createMessage"]>(),
  createScheduledMessage: vi.fn<RoomObjectRpc["createScheduledMessage"]>(),
  createWebhookMessage: vi.fn<RoomObjectRpc["createWebhookMessage"]>(),
  deleteAll: vi.fn<RoomObjectRpc["deleteAll"]>(),
  deleteFile: vi.fn<RoomObjectRpc["deleteFile"]>(),
  deleteLinkPreview: vi.fn<RoomObjectRpc["deleteLinkPreview"]>(),
  deleteMessage: vi.fn<RoomObjectRpc["deleteMessage"]>(),
  deleteScheduledMessage: vi.fn<RoomObjectRpc["deleteScheduledMessage"]>(),
  deleteUserMessages: vi.fn<RoomObjectRpc["deleteUserMessages"]>(),
  deleteUserReactions: vi.fn<RoomObjectRpc["deleteUserReactions"]>(),
  detachMember: vi.fn<RoomObjectRpc["detachMember"]>(),
  exportUserMessages: vi.fn<RoomObjectRpc["exportUserMessages"]>(),
  exportUserReactions: vi.fn<RoomObjectRpc["exportUserReactions"]>(),
  notifyOnlineMembers: vi.fn<RoomObjectRpc["notifyOnlineMembers"]>(),
  pinMessage: vi.fn<RoomObjectRpc["pinMessage"]>(),
  readMessages: vi.fn<RoomObjectRpc["readMessages"]>(),
  readMessagesByIds: vi.fn<RoomObjectRpc["readMessagesByIds"]>(),
  readReactions: vi.fn<RoomObjectRpc["readReactions"]>(),
  readScheduledMessages: vi.fn<RoomObjectRpc["readScheduledMessages"]>(),
  readThread: vi.fn<RoomObjectRpc["readThread"]>(),
  readThreads: vi.fn<RoomObjectRpc["readThreads"]>(),
  reconcileDerivedCounts: vi.fn<RoomObjectRpc["reconcileDerivedCounts"]>(),
  removeMember: vi.fn<RoomObjectRpc["removeMember"]>(),
  removeReaction: vi.fn<RoomObjectRpc["removeReaction"]>(),
  requestDerivedCountReconcile: vi.fn<RoomObjectRpc["requestDerivedCountReconcile"]>(),
  searchMessages: vi.fn<RoomObjectRpc["searchMessages"]>(),
  setMemberStatus: vi.fn<RoomObjectRpc["setMemberStatus"]>(),
  unpinMessage: vi.fn<RoomObjectRpc["unpinMessage"]>(),
  updateMessage: vi.fn<RoomObjectRpc["updateMessage"]>(),
  updateScheduledMessage: vi.fn<RoomObjectRpc["updateScheduledMessage"]>(),
  votePoll: vi.fn<RoomObjectRpc["votePoll"]>(),
} satisfies RoomObjectRpc;

describe.todo("useRoomObject");
