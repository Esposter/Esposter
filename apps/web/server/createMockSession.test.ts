import type { AuthSession } from "#server/models/auth/AuthSession";

import { v7 } from "uuid";
import { describe } from "vitest";

export const createMockSession = (userId: string): AuthSession["session"] => {
  const createdAt = new Date(0);
  return {
    createdAt,
    expiresAt: new Date(createdAt.getTime() + Temporal.Duration.from({ days: 1 }).total("milliseconds")),
    id: v7(),
    // Unique like the real thing — `sessions.token` is unique, and every session fabricated here becomes a row
    token: v7(),
    updatedAt: createdAt,
    userId,
  };
};

describe.todo("createMockSession");
