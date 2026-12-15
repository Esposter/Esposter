import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm } from "node:fs/promises";
import { afterEach, beforeEach, describe } from "vitest";

// A temporary directory each test writes into, removed after it.
// It registers its own hooks, so it must be called at the top of the suite, before the suite's own hooks.
// It returns a getter for the directory, since each test gets its own.
export const setupTempDirectory = (prefix: string): (() => string) => {
  let directory = "";

  beforeEach(async () => {
    directory = await createTempDirectory(prefix);
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  return () => directory;
};

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("setupTempDirectory");
