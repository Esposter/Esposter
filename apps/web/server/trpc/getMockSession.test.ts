import type { AuthSession } from "#server/models/auth/AuthSession";

import { authMocks } from "#server/authMocks.test";
import { createMockSession } from "#server/createMockSession.test";
import { describe } from "vitest";

// The identity every test acts as unless it names another, and reads to learn who it is. One session for the whole
// Run, so a test comparing what it read against what it passed is comparing the same device
const defaultAuthSession: AuthSession = {
  get session() {
    defaultSession ??= createMockSession(authMocks.user.id);
    return defaultSession;
  },
  user: authMocks.user,
};
let defaultSession: AuthSession["session"] | undefined;

export const getMockSession = () => defaultAuthSession;

describe.todo("getMockSession");
