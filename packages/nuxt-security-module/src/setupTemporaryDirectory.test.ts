import { createTempDirectory } from "@esposter/shared-node/cache";
import { rm } from "node:fs/promises";
import { afterEach, beforeEach, describe } from "vitest";

// Registers the hooks that give each test a fresh directory and remove it afterwards, and returns the getter for the
// Directory the current test owns
export const setupTemporaryDirectory = (): (() => string) => {
  let directory = "";

  beforeEach(async () => {
    directory = await createTempDirectory("nuxt-security-module-");
  });

  afterEach(async () => {
    await rm(directory, { force: true, recursive: true });
  });

  return () => directory;
};

describe.todo("setupTemporaryDirectory");
