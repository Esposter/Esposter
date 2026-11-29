import type { Meta } from "#server/models/trpc/Meta";
import type { Context } from "#server/trpc/context";
import type { RawCallerFactory } from "#server/trpc/createWakeCheckedCaller.test";
import type { ColumnTopic } from "@esposter/db-schema";
import type { WakeRecord } from "@esposter/shared-node/wake-check";
import type { AnyRouter } from "@trpc/server";

import { getWakeRecordDirectory } from "@esposter/shared-node/wake-check";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, describe, expect } from "vitest";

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

// The app's procedures keyed by their own identity, which a suite's router shares with the app's: the path each is
// Called by in the app's router, and whether the run-level check requires a suite to call it (no static reason)
const getAppProcedures = async () => {
  const { trpcRouter }: { trpcRouter: AnyRouter } = await import("#server/trpc/routers/index");
  return Object.entries(trpcRouter._def.procedures).map(([path, procedure]) => ({
    path,
    procedure,
    watched: (procedure._def.meta as Meta | undefined)?.staticReason === undefined,
  }));
};

// Takes the failures found since the last take, which a self-test reads before the after-each check does
export const takeWakeFailures = (): string[] => {
  const taken = wakeCheck.failures;
  wakeCheck.failures = [];
  return taken;
};

// Asserts after each test that no write changed a read it did not wake, then forgets the test's reads
const verifyWakes = () => {
  expect(takeWakeFailures()).toStrictEqual([]);
  wakeCheck.reads = new Map();
};

// Leaves one record per test file that made a call, which the run-level check reads across every file of the run
const writeWakeRecord = async () => {
  if (wakeCheck.calledProcedures.size === 0 && wakeCheck.counts.writes === 0) return;
  const appProcedures = await getAppProcedures();
  const called = appProcedures
    .filter(({ procedure }) => wakeCheck.calledProcedures.has(procedure))
    .map(({ path }) => path);
  const directory = getWakeRecordDirectory(process.cwd());
  mkdirSync(directory, { recursive: true });
  const { testPath } = expect.getState();
  const fileHash = createHash("sha256").update(String(testPath)).digest("hex").slice(0, 16);
  const record: WakeRecord = {
    called: called.toSorted((firstPath, secondPath) => firstPath.localeCompare(secondPath)),
    counts: wakeCheck.counts,
    file: String(testPath),
    watched: appProcedures.filter(({ watched }) => watched).map(({ path }) => path),
  };
  writeFileSync(join(directory, `${fileHash}.json`), JSON.stringify(record));
};

// Registered as the check loads, which is during the collection of a file whose caller reaches it, so a file that
// Builds no caller never loads the check
afterEach(verifyWakes);

afterAll(writeWakeRecord);

describe.todo("liveTopicWakeCheck");
