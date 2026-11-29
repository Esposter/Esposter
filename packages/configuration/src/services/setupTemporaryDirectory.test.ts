import { TEST_FILENAME } from "#src/services/fixtureConstants.test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe } from "vitest";

// A temporary directory each test writes into, removed after it. Registers its hooks itself.
// So it must be called at the top of the suite, before the suite's own hooks. Returns a getter for the directory, since
// Each test gets its own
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
