/* oxlint-disable no-restricted-imports -- exception: this package cannot depend on shared-node (a published plugin or
   the shared configuration), so its test keeps the operating system's temp folder */
import { TEST_FILENAME } from "#src/services/fixtureConstants.test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe } from "vitest";

// A temporary directory each test writes into, removed after it. Registers its hooks itself.
// It returns a getter for the directory, since each test gets its own
export const setupTemporaryDirectory = (): (() => string) => {
  let directory = "";

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), TEST_FILENAME));
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  return () => directory;
};

describe.todo("setupTemporaryDirectory");
