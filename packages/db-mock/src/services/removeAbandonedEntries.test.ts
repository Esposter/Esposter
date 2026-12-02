import { BUILD_PREFIX, COPY_PREFIX, REMOVE_PREFIX, TEMPLATE_ROOT } from "#src/services/constants";
import { removeAbandonedEntries } from "#src/services/removeAbandonedEntries";
import { takeOne } from "@esposter/shared";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, rmSync, utimesSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("node:fs"), async (importOriginal) => {
  const nodeFs = await importOriginal();
  return { ...nodeFs, rmSync: vi.fn<typeof nodeFs.rmSync>(nodeFs.rmSync) };
});

// Every suite that makes a mock database reaps the one shared folder, so a root of this file's own keeps another
// Process's reaper from taking an entry the test has just made, and another's leftover from being counted as its own
vi.mock(import("#src/services/constants"), async (importOriginal) => {
  const constants = await importOriginal();
  const { v7 } = await import("uuid");
  return { ...constants, TEMPLATE_ROOT: `${constants.TEMPLATE_ROOT}-${v7()}` };
});

const createEntry = (name: string, modified: Date) => {
  const path = join(TEMPLATE_ROOT, name);
  mkdirSync(path, { recursive: true });
  utimesSync(path, modified, modified);
};

describe(removeAbandonedEntries, () => {
  // A process id no process holds, which the process check reads as gone
  const DEAD_PROCESS_ID = 2 ** 30;
  // The name the reaper gives an entry it renames aside in this process, which no other process's removal shares
  const removingPrefix = `${REMOVE_PREFIX}-${process.pid}-`;
  // The clock the suite pins, sixty days past the epoch, so a stamp at the epoch is past the template's age
  const PINNED_NOW = Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 1440 });

  beforeEach(() => {
    vi.useFakeTimers({ now: PINNED_NOW, toFake: ["Date"] });
  });

  afterEach(() => {
    vi.mocked(rmSync).mockReset();
    vi.restoreAllMocks();
    vi.useRealTimers();
    rmSync(TEMPLATE_ROOT, { force: true, recursive: true });
  });

  // A copy or a build of a process that has exited is nothing a run reads. A template is reaped only once no run has
  // Read it for its age, so a template in use is kept, and a template unused past its age is removed
  test("removes a copy or build of an exited process and a template unused past its age, and keeps the rest", () => {
    expect.hasAssertions();

    const recent = new Date(PINNED_NOW.subtract({ hours: 24 }).epochMilliseconds);
    const staleTemplate = createHash("sha256").update("").digest("hex");
    const recentTemplate = createHash("sha256").update(" ").digest("hex");
    const removed = [`${COPY_PREFIX}-${DEAD_PROCESS_ID}-a`, `${BUILD_PREFIX}-${DEAD_PROCESS_ID}-a`, staleTemplate];
    const kept = [`${BUILD_PREFIX}-${process.pid}-a`, recentTemplate];
    for (const name of [...removed, ...kept]) createEntry(name, name === staleTemplate ? new Date(0) : recent);

    removeAbandonedEntries();

    expect([...removed, ...kept].filter((name) => existsSync(join(TEMPLATE_ROOT, name)))).toStrictEqual(kept);
  });

  // A template is renamed aside before its recursive removal, so a read finds it whole or not at all: the removal runs
  // On the aside, while the template's own name is already gone
  test("renames a template aside before its removal begins, so the removal never runs on its own name", () => {
    expect.hasAssertions();

    const name = createHash("sha256").update("").digest("hex");
    const path = join(TEMPLATE_ROOT, name);
    createEntry(name, new Date(0));
    const removeEntry = vi.mocked(rmSync).getMockImplementation();
    const templateExistsDuringRemoval: boolean[] = [];
    vi.mocked(rmSync).mockImplementation((target, options) => {
      if (basename(String(target)).startsWith(removingPrefix)) templateExistsDuringRemoval.push(existsSync(path));
      removeEntry?.(target, options);
    });

    removeAbandonedEntries();

    expect(templateExistsDuringRemoval).toStrictEqual([false]);
  });

  // On Windows a copy stays locked while the Miniflare process that opened it runs, which can outlive its test process
  test("keeps an entry it cannot remove, warning with the aside it is left at, rather than failing the file that made the next copy", () => {
    expect.hasAssertions();

    const name = `${COPY_PREFIX}-${DEAD_PROCESS_ID}-a`;
    const path = join(TEMPLATE_ROOT, name);
    createEntry(name, new Date(0));
    const removeEntry = vi.mocked(rmSync).getMockImplementation();
    const removalTargets: string[] = [];
    vi.mocked(rmSync).mockImplementation((target, options) => {
      if (basename(String(target)).startsWith(removingPrefix)) {
        removalTargets.push(String(target));
        throw new Error(" ");
      }
      removeEntry?.(target, options);
    });
    const consoleError = vi.spyOn(console, "error").mockReturnValue(undefined);

    expect(() => {
      removeAbandonedEntries();
    }).not.toThrow();

    // The entry left its name when it was renamed aside, and the aside is what a later run removes
    const aside = takeOne(removalTargets, 0);
    const [logged] = takeOne(consoleError.mock.calls, 0);

    expect([existsSync(path), existsSync(aside), removalTargets.length]).toStrictEqual([false, true, 1]);
    expect(logged).toBe(`Kept ${aside}, which a later run removes once nothing holds it open`);
  });
});
