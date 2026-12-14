import type { Meta } from "#server/models/trpc/Meta";
import type { WakeRecord } from "@esposter/shared-node/wake-check";
import type { AnyRouter } from "@trpc/server";

import { takeWakeFailures } from "#server/trpc/takeWakeFailures.test";
import { wakeCheck } from "#server/trpc/wakeCheck.test";
import { getWakeRecordDirectory } from "@esposter/shared-node/wake-check";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, describe, expect } from "vitest";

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
