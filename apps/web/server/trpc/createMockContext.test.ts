import type { AuthSession } from "#server/models/auth/AuthSession";
import type { Context } from "#server/trpc/context";

import { createMockDb } from "#server/trpc/createMockDb.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { describe } from "vitest";

// A request's context, as the default identity unless the test names another caller, and signed out for null. The
// Caller is fixed for the context's life, as one request's is, so a test acting as two people holds two contexts
export const createMockContext = async (authSession: AuthSession | null = getMockSession()): Promise<Context> => ({
  db: await createMockDb(),
  headers: new Headers(),
  ipAddress: "::1",
  responseHeaders: new Headers(),
  session: authSession?.session ?? null,
  user: authSession?.user ?? null,
});

describe.todo("createMockContext");
