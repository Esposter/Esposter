import { GENERATED_PATH, OUTSIDE_PATH, UNFORMATTED_SOURCE } from "#src/services/format/constants.test";
import { linkFormatterDependencies } from "#src/services/format/linkFormatterDependencies.test";
import { setupTemporaryRoot } from "#src/services/format/setupTemporaryRoot.test";
import { OXFMT_CONFIGURATION_FILE, REPOSITORY_ROOT, VITE_CONFIGURATION_FILE } from "#src/services/shared/constants";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { beforeEach, describe } from "vitest";

// A temporary checkout holding the two files, each unformatted, and an empty vite configuration for vize to read.
// Its oxfmt configuration is a copy of the repository's, so the patterns the test runs under are the repository's own.
// The path is the physical one: the formatter matches its ignore patterns against the path it resolves.
// Through a symlinked temporary folder, that resolved path is not the one the patterns name.
// Returns a getter for the checkout, since each test gets its own
export const setupFormatterTree = (): (() => string) => {
  const getRoot = setupTemporaryRoot();

  beforeEach(() => {
    const root = getRoot();
    copyFileSync(join(REPOSITORY_ROOT, OXFMT_CONFIGURATION_FILE), join(root, OXFMT_CONFIGURATION_FILE));
    linkFormatterDependencies(root);
    writeFileSync(join(root, VITE_CONFIGURATION_FILE), "export default {};\n");
    for (const path of [GENERATED_PATH, OUTSIDE_PATH]) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), UNFORMATTED_SOURCE);
    }
  });

  return getRoot;
};

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("setupFormatterTree");
