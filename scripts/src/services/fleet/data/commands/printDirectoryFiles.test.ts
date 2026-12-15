import type { MockInstance } from "vitest";

import { printDirectoryFiles } from "#src/services/fleet/data/commands/printDirectoryFiles";
import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

describe(printDirectoryFiles, () => {
  const EXTRACTED = TEST_FILENAME;
  const OUTSIDE = `../${TEST_FILENAME}`;

  let info: MockInstance<typeof console.info>;
  let parityDirectory: string;
  let rootDirectory: string;

  // The lines the listing printed, one per directory
  const printed = (): string[] => info.mock.calls.map(([line]) => String(line));

  beforeEach(() => {
    rootDirectory = createTempDirectorySync("print-directory-files-");
    parityDirectory = join(rootDirectory, "parity");
    mkdirSync(join(parityDirectory, EXTRACTED), { recursive: true });
    mkdirSync(join(rootDirectory, TEST_FILENAME));
    info = vi.spyOn(console, "info").mockReturnValue(undefined);
  });

  afterEach(() => {
    info.mockRestore();
    rmSync(rootDirectory, { force: true, recursive: true });
  });

  test("refuses a directory that climbs out of the parity directory before printing any", async () => {
    expect.hasAssertions();

    await expect(printDirectoryFiles(parityDirectory, [EXTRACTED, OUTSIDE])).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: ../a, is not a directory inside the parity directory]`,
    );
    expect(printed()).toStrictEqual([]);
  });

  test("prints a directory inside the parity directory", async () => {
    expect.hasAssertions();

    await printDirectoryFiles(parityDirectory, [EXTRACTED]);

    expect(printed()).toStrictEqual([JSON.stringify({ directory: EXTRACTED, files: [] })]);
  });
});
