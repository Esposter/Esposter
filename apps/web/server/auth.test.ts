import type { auth as realAuth } from "#server/auth";

import { authMocks } from "#server/authMocks.test";
import { describe } from "vitest";

// The better-auth surface the server reads — the four methods are the whole of it, so the rest of the instance
// Is uncalled. Registered over `#server/auth` by the vitest setup file, never by a `vi.mock` in a helper: a
// Mock is hoisted only within the file that writes it, so one written beside the session helpers reached a suite
// Only while that module loaded before the suite's router import loaded the real one
export const auth = {
  api: {
    createApiKey: authMocks.createApiKey,
    // Answered in the shape the caller asks for: a read that forwards the extended cookie asks for the headers too
    getSession: async (input?: { returnHeaders?: boolean }) => {
      const authSession = await authMocks.getSession();
      return input?.returnHeaders ? { headers: new Headers(), response: authSession } : authSession;
    },
    revokeOtherSessions: authMocks.revokeOtherSessions,
    revokeSession: authMocks.revokeSession,
  },
} as unknown as typeof realAuth;

describe.todo("auth");
