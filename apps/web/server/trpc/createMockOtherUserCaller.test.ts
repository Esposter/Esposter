import type { AuthSession } from "#server/models/auth/AuthSession";
import type { Context } from "#server/trpc/context";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { TRPCBuiltRouter, TRPCRouterRecord } from "@trpc/server";

import { createMockAuthSession } from "#server/trpc/createMockAuthSession.test";
import { createMockCaller } from "#server/trpc/createMockCaller.test";
import { describe } from "vitest";

// A router's caller acting as a second user of the test's own: a new one unless an existing user is named, as
// `createMockAuthSession` makes them. The person a test acts on the data of, beside the caller it acts as
export const createMockOtherUserCaller = async <TRecord extends TRPCRouterRecord>(
  router: TRPCBuiltRouter<TRPCRouter["_def"]["_config"]["$types"], TRecord>,
  db: Context["db"],
  existingUser?: AuthSession["user"],
) => createMockCaller(router, await createMockAuthSession(db, existingUser));

describe.todo("createMockOtherUserCaller");
