import type { AuthSession } from "#server/models/auth/AuthSession";
import type { TRPCRouter } from "#server/trpc/routers/index";
import type { TRPCBuiltRouter, TRPCRouterRecord } from "@trpc/server";

import { createMockContext } from "#server/trpc/createMockContext.test";
import { createCallerFactory } from "#server/trpc/index";
import { describe } from "vitest";

// A router's caller acting as the given caller, as `createMockContext` reads it: the default identity when none is
// Named, signed out for null
export const createMockCaller = async <TRecord extends TRPCRouterRecord>(
  router: TRPCBuiltRouter<TRPCRouter["_def"]["_config"]["$types"], TRecord>,
  authSession?: AuthSession | null,
) => createCallerFactory(router)(await createMockContext(authSession));

describe.todo("createMockCaller");
