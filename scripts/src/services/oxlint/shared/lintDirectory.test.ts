import { OXLINT_BINARY_PATH, OXLINT_CONFIG_FILENAME } from "#src/services/shared/constants";
import { getStandaloneOxcEnvironment } from "#src/services/shared/getStandaloneOxcEnvironment";
import { spawnSync } from "@esposter/shared-node/child-process";
import { join } from "node:path";
import { describe } from "vitest";

// One oxlint pass over a directory, with the config a suite wrote there and the flags it asks for
export const lintDirectory = (directory: string, flags: string[]) =>
  spawnSync(
    process.execPath,
    [
      OXLINT_BINARY_PATH,
      "--config",
      join(directory, OXLINT_CONFIG_FILENAME),
      ...flags,
      "--disable-nested-config",
      directory,
    ],
    { cwd: directory, encoding: "utf8", env: getStandaloneOxcEnvironment() },
  );

describe.todo("lintDirectory");
