import type { UserObjectRpc } from "@esposter/db-schema";

import { describe, vi } from "vitest";

// The person's every RPC as a typed fake a test programs: each contract is listed in full with `satisfies`, so a
// Method added to the interface fails here until it has a fake
export const userObject = {
  addJoinedCall: vi.fn<UserObjectRpc["addJoinedCall"]>(),
  addReminder: vi.fn<UserObjectRpc["addReminder"]>(),
  addScheduledMessage: vi.fn<UserObjectRpc["addScheduledMessage"]>(),
  addSentMessage: vi.fn<UserObjectRpc["addSentMessage"]>(),
  broadcastEvent: vi.fn<UserObjectRpc["broadcastEvent"]>(),
  closeSession: vi.fn<UserObjectRpc["closeSession"]>(),
  countScheduledMessageJobs: vi.fn<UserObjectRpc["countScheduledMessageJobs"]>(),
  erase: vi.fn<UserObjectRpc["erase"]>(),
  invalidate: vi.fn<UserObjectRpc["invalidate"]>(),
  readJoinedCallIds: vi.fn<UserObjectRpc["readJoinedCallIds"]>(),
  readReminders: vi.fn<UserObjectRpc["readReminders"]>(),
  readScheduledMessages: vi.fn<UserObjectRpc["readScheduledMessages"]>(),
  readSentMessages: vi.fn<UserObjectRpc["readSentMessages"]>(),
  reconcileTodoReminders: vi.fn<UserObjectRpc["reconcileTodoReminders"]>(),
  removeJoinedCall: vi.fn<UserObjectRpc["removeJoinedCall"]>(),
  removeReminder: vi.fn<UserObjectRpc["removeReminder"]>(),
  removeRoomScheduledItems: vi.fn<UserObjectRpc["removeRoomScheduledItems"]>(),
  removeScheduledMessage: vi.fn<UserObjectRpc["removeScheduledMessage"]>(),
  removeSentMessages: vi.fn<UserObjectRpc["removeSentMessages"]>(),
  removeSentMessagesInRoom: vi.fn<UserObjectRpc["removeSentMessagesInRoom"]>(),
  replaceSession: vi.fn<UserObjectRpc["replaceSession"]>(),
  roomActivity: vi.fn<UserObjectRpc["roomActivity"]>(),
  updateAchievement: vi.fn<UserObjectRpc["updateAchievement"]>(),
  updateUsage: vi.fn<UserObjectRpc["updateUsage"]>(),
  updateUserToRoom: vi.fn<UserObjectRpc["updateUserToRoom"]>(),
  upsertStatus: vi.fn<UserObjectRpc["upsertStatus"]>(),
} satisfies UserObjectRpc;

describe.todo("userObject");
