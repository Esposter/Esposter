import type { UserObjectCall } from "#server/composables/realtime/userObjectCalls.test";
import type { useUserObject as useRealUserObject } from "#server/composables/realtime/useUserObject";

import { createObjectStubDouble } from "#server/composables/realtime/createObjectStubDouble.test";
import { userObjectCalls } from "#server/composables/realtime/userObjectCalls.test";
import { describe } from "vitest";

// The person's stub answers each call the way the person's `invoke` does. A read answers with nothing held: the double
// Keeps no state, so its read and write sets are empty too.
export const useUserObject = (userId: string): ReturnType<typeof useRealUserObject> =>
  createObjectStubDouble<ReturnType<typeof useRealUserObject>, UserObjectCall>(
    userObjectCalls,
    (method, args) => ({ args, method, userId }),
    (method) => Promise.resolve({ readSet: [], result: method.startsWith("read") ? [] : undefined, writeSet: [] }),
  );

describe.todo("useUserObject");
