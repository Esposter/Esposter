import type { ObjectInvocation } from "@esposter/db";

import { createObjectStub } from "@esposter/db";
import { describe } from "vitest";

// The stub an object's test double resolves to. `invoke` records the call and answers it through `answer`, and `fetch`
// is the socket's upgrade, which the wrapper forwards to the stub itself rather than through `invoke`, so it is
// Recorded and answered with nothing. The caller names each call by the id it was sent to, through `recordCall`.
export const createObjectStubDouble = <Stub extends object, Call>(
  calls: Call[],
  recordCall: (method: string, args: unknown[]) => Call,
  answer: (method: string, args: unknown[]) => Promise<ObjectInvocation>,
): Stub =>
  createObjectStub(
    new Proxy({} as Stub, {
      get: (_target, member: string) => {
        if (member === "invoke")
          return (method: string, args: unknown[]) => {
            calls.push(recordCall(method, args));
            return answer(method, args);
          };
        if (member === "fetch")
          return (...args: unknown[]) => {
            calls.push(recordCall(member, args));
            return Promise.resolve(undefined);
          };
        return undefined;
      },
    }),
  );

describe.todo("createObjectStubDouble");
