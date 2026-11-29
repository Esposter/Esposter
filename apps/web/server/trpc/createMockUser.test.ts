import type { Context } from "#server/trpc/context";

import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { describe } from "vitest";

// A second user for the test to act on rather than act as
export const createMockUser = async (db: Context["db"]) => (await createMockAuthSession(db)).user;

describe.todo("createMockUser");
