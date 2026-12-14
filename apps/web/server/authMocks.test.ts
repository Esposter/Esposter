import type { AuthSession } from "#server/models/auth/AuthSession";
import type { ApiKeyPermissions } from "@esposter/db-schema";

import { createMockSession } from "#server/createMockSession.test";
import { insertMockSession } from "#server/insertMockSession.test";
import { sessionInsertBinding } from "#server/sessionInsertBinding.test";
import { v7 } from "uuid";
import { describe, vi } from "vitest";

const createdAt = new Date(0);
const user: AuthSession["user"] = {
  biography: "",
  createdAt,
  email: "",
  emailVerified: true,
  id: v7(),
  image: null,
  name: "name",
  updatedAt: createdAt,
};

export const authMocks = {
  // A key is made by the plugin from the server, which is the one side allowed to set its permissions
  createApiKey:
    vi.fn<
      (input: { body: { name: string; permissions: ApiKeyPermissions; userId: string } }) => Promise<{ key: string }>
    >(),
  // Async like the real thing, and awaited by its one caller, `readSession`, which is what lets every session a request
  // Is handed be a row as well as an object — `pushSubscriptions.sessionId` references one. A fresh session per call is
  // Deliberate: a suite driving two requests is driving two devices, and several rely on that
  getSession: vi.fn<() => Promise<AuthSession | null>>(async () => {
    const authSession = { session: createMockSession(user.id), user } as const satisfies AuthSession;
    await insertMockSession(authSession);
    return authSession;
  }),
  // The session-management endpoints read the session table directly but revoke through better-auth, so its
  // Two revoke methods are stubbed here alongside getSession
  revokeOtherSessions: vi.fn<(input: { headers: Headers }) => Promise<void>>(),
  revokeSession: vi.fn<(input: { body: { token: string }; headers: Headers }) => Promise<void>>(),
  sessionInsertBinding,
  user,
};

describe.todo("authMocks");
