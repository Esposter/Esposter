import type { RawCallerFactory } from "#server/models/trpc/RawCallerFactory";
import type { Context } from "#server/trpc/context";
import type { AnyRouter } from "@trpc/server";

import { actual } from "#server/trpc/actual.test";
import { createWakeCheckedCaller } from "#server/trpc/createWakeCheckedCaller.test";
import { describe } from "vitest";

const createRawCallerFactory = actual.createCallerFactory as unknown as RawCallerFactory;

// A suite's caller, as tRPC builds it, with every call it makes checked by the wake check. Its type is tRPC's own
export const createCallerFactory = ((routerToCall: AnyRouter) => (context: Context) =>
  createWakeCheckedCaller(
    createRawCallerFactory,
    routerToCall,
    context,
  )) as unknown as typeof actual.createCallerFactory;

describe.todo("createCallerFactory");
