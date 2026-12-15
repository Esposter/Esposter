import type { AuthSession } from "#server/models/auth/AuthSession";
import type { Context } from "#server/trpc/context";

import { createMockSession } from "#server/createMockSession.test";
import { insertMockSession } from "#server/insertMockSession.test";
import { usersInAuth } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { v7 } from "uuid";
import { describe } from "vitest";

// A user of the test's own with a session row of their own: a second person for the test to act as or act on, or, given
// A user it already has, a second device of theirs
export const createMockAuthSession = async (
  db: Context["db"],
  existingUser?: AuthSession["user"],
): Promise<AuthSession> => {
  const createdAt = new Date();
  const user =
    existingUser ??
    takeOne(
      await db
        .insert(usersInAuth)
        .values({
          createdAt,
          email: v7(),
          emailVerified: true,
          id: v7(),
          image: "image",
          // Unique, since the user search matches by name and a shared one makes every mock user a hit
          name: v7(),
          updatedAt: createdAt,
        })
        .returning(),
    );
  const authSession = { session: createMockSession(user.id), user } satisfies AuthSession;
  await insertMockSession(authSession);
  return authSession;
};

describe.todo("createMockAuthSession");
