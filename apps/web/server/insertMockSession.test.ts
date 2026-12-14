import type { AuthSession } from "#server/models/auth/AuthSession";

import { sessionInsertBinding } from "#server/sessionInsertBinding.test";
import { sessionsInAuth } from "@esposter/db-schema";
import { describe } from "vitest";

export const insertMockSession = async ({ session, user: sessionUser }: AuthSession) => {
  if (!sessionInsertBinding.insert) return;
  await sessionInsertBinding
    .insert(sessionsInAuth)
    .values({
      expiresAt: session.expiresAt,
      id: session.id,
      token: session.token,
      updatedAt: session.updatedAt,
      userId: sessionUser.id,
    });
};

describe.todo("insertMockSession");
