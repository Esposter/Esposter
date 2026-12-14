import type { useCallObject as useRealCallObject } from "#server/composables/realtime/useCallObject";

import { callObjectCalls } from "#server/composables/realtime/callObjectCalls.test";
import { describe } from "vitest";

export const useCallObject = (callSessionId: string): ReturnType<typeof useRealCallObject> =>
  new Proxy({} as ReturnType<typeof useRealCallObject>, {
    get:
      (_target, method: string) =>
      (...args: unknown[]) => {
        callObjectCalls.push({ args, callSessionId, method });
        return Promise.resolve();
      },
  });

describe.todo("useCallObject");
