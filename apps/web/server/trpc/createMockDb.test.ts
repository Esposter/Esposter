import type { Context } from "#server/trpc/context";

import { authMocks } from "#server/authMocks.test";
import { insertMockSession } from "#server/insertMockSession.test";
import { getMockSession } from "#server/trpc/getMockSession.test";
import { createMockDb as baseCreateMockDb } from "@esposter/db-mock";
import { usersInAuth } from "@esposter/db-schema";
import { describe } from "vitest";

const seedMockDb = async () => {
  const { db } = await baseCreateMockDb();
  authMocks.sessionInsertBinding.insert = db.insert.bind(db);
  await db.insert(usersInAuth).values({ ...authMocks.user, image: authMocks.user.image ?? "" });
  await insertMockSession(getMockSession());
  return db;
};

// A file's contexts share one database, so the default user and session are written once, by the first context it makes
let seededDatabase: Promise<Context["db"]> | undefined;
export const createMockDb = async () => {
  seededDatabase ??= seedMockDb();
  return seededDatabase;
};

describe.todo("createMockDb");
