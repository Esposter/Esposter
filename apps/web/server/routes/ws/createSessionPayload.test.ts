import type { readSession } from "#server/services/auth/readSession";

import { SESSION_USER_ID } from "#server/routes/ws/constants.test";
import { describe } from "vitest";

export const createSessionPayload = () =>
  ({ session: { expiresAt: new Date(0), id: "session-abcdefghijklmnop" }, user: { id: SESSION_USER_ID } }) as Awaited<
    ReturnType<typeof readSession>
  >;

describe.todo("createSessionPayload");
