import type { readSession } from "#server/services/auth/readSession";

import { describe } from "vitest";

export const SESSION_USER_ID = "22222222-2222-7222-8222-222222222222";

export const createSessionPayload = () =>
  ({ session: { expiresAt: new Date(0), id: "session-abcdefghijklmnop" }, user: { id: SESSION_USER_ID } }) as Awaited<
    ReturnType<typeof readSession>
  >;

describe.todo("createSessionPayload");
