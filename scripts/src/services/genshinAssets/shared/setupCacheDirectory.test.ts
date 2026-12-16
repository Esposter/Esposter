import { TEST_FILENAME } from "#src/services/shared/fixtureConstants.test";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm } from "node:fs/promises";
import { afterEach, beforeEach, describe, vi } from "vitest";

// A temporary folder made before each of the suite's tests and removed after it, with the hooks registered here,
// so the suite reads the folder's path through the getter it is answered
export const setupCacheDirectory = (): (() => string) => {
  let cacheDirectory = "";

  beforeEach(async () => {
    cacheDirectory = await createTempDirectory(TEST_FILENAME);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(cacheDirectory, { force: true, recursive: true });
  });

  return () => cacheDirectory;
};

describe.todo("setupCacheDirectory");
