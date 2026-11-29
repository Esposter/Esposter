import { NODE_MODULES_DIRECTORY } from "#src/services/dependencies/score/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { describe } from "vitest";

const CONFIGURATION_PACKAGE = join("packages", "configuration");

// A scratch tree holding a copy of the root oxfmt configuration links what that copy imports to the repository's:
// `node_modules` for `oxfmt` and the shared configuration, and the configuration package's source by its path
export const linkFormatterDependencies = (root: string): void => {
  symlinkSync(join(REPOSITORY_ROOT, NODE_MODULES_DIRECTORY), join(root, NODE_MODULES_DIRECTORY), "junction");
  mkdirSync(join(root, "packages"));
  symlinkSync(join(REPOSITORY_ROOT, CONFIGURATION_PACKAGE), join(root, CONFIGURATION_PACKAGE), "junction");
};

// Fixtures only: a suite here would run again in every file that imports them
describe.todo("linkFormatterDependencies");
