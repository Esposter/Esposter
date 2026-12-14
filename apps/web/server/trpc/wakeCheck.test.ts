import type { RawCallerFactory } from "#server/models/trpc/RawCallerFactory";
import type { Context } from "#server/trpc/context";
import type { ColumnTopic } from "@esposter/db-schema";
import type { AnyRouter } from "@trpc/server";

import { describe } from "vitest";

// A read answered by a query that published nothing, kept to be asked again after a later write. It is asked again as
// The Context it was answered in, so it is answered for the viewer it was answered for
interface ObservedRead {
  answer: string;
  args: unknown;
  context: Context;
  createCaller: RawCallerFactory;
  path: string;
  router: AnyRouter;
  topics: ColumnTopic[];
}

// The state one file's tests share: the calls and writes it saw, its reads and the failures found
export const wakeCheck = {
  // The procedures this file called, as the router each was built in holds them.
  // A suite builds its caller from its own router.
  // So the app's path for a procedure is found from the app's router once the file's tests are done, not during them.
  calledProcedures: new Set<unknown>(),
  // What the wake check saw in this file, summed across the run by its teardown
  counts: { changed: 0, reruns: 0, writes: 0 },
  // Every failure found since a test last took them, each naming the read a write changed and the write that changed it
  failures: [] as string[],
  // The reads of the running test, each the latest answer it gave
  reads: new Map<string, ObservedRead>(),
  // The writes a rerun was refused, counted so a read that tried to write is recognised whatever became of its error
  refusedWrites: 0,
};

describe.todo("wakeCheck");
