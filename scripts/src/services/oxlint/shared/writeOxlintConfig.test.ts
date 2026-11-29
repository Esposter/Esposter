import { OXLINT_CONFIG_FILENAME } from "#src/services/shared/constants";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe } from "vitest";

// A JSON config rather than a `.ts` one: the body is serialized, and the config sits in the linted directory
export const writeOxlintConfig = (directory: string, jsPlugins: string[], rules: string[]): void => {
  writeFileSync(
    join(directory, OXLINT_CONFIG_FILENAME),
    JSON.stringify({
      categories: {},
      jsPlugins: jsPlugins.map((plugin) => plugin.replaceAll("\\", "/")),
      plugins: [],
      rules: Object.fromEntries(rules.map((rule) => [rule, "error"])),
    }),
  );
};

describe.todo("writeOxlintConfig");
