import type { useUserObject as useRealUserObject } from "#server/composables/realtime/useUserObject";
import type { ObjectInvocation } from "@esposter/db";
import type { UserObjectRpc } from "@esposter/db-schema";

import { createObjectStub } from "@esposter/db";
import { describe, vi } from "vitest";

// Every RPC a person's object was sent, in order, with the person it was sent to.
// The stub exists only inside the Worker, so a test asserts what was called rather than what the object then did.
export interface UserObjectCall {
  args: unknown[];
  method: string;
  userId: string;
}
const userObjectCallsHolder = vi.hoisted(() => ({ userObjectCalls: [] as UserObjectCall[] }));
export const userObjectCalls = userObjectCallsHolder.userObjectCalls;

// Answers one call the way the person's `invoke` does.
// A read answers with nothing held: the double keeps no state, so its read and write sets are empty too.
const invokeUserObject = (userId: string, method: string, args: unknown[]): Promise<ObjectInvocation> => {
  userObjectCalls.push({ args, method, userId });
  return Promise.resolve({ readSet: [], result: method.startsWith("read") ? [] : undefined, writeSet: [] });
};

// The stub a person resolves to: `invoke` answers every RPC method.
// `fetch` is the socket's upgrade, which the wrapper forwards to the stub itself rather than through `invoke`.
const createUserObjectStub = (userId: string) =>
  new Proxy({} as ReturnType<typeof useRealUserObject>, {
    get: (_target, member: string) => {
      if (member === "invoke") return (method: string, args: unknown[]) => invokeUserObject(userId, method, args);
      if (member === "fetch")
        return (...args: unknown[]) => {
          userObjectCalls.push({ args, method: member, userId });
          return Promise.resolve(undefined);
        };
      return undefined;
    },
  });

export const useUserObject = (userId: string): ReturnType<typeof useRealUserObject> =>
  createObjectStub(createUserObjectStub(userId));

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

describe.todo("useUserObject");
