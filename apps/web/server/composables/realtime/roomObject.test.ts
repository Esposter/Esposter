import type { RoomObjectRpc } from "@esposter/db-schema";

import { describe, vi } from "vitest";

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

describe.todo("roomObject");
