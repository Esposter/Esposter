import type { InstalledManifest } from "#src/models/dependencies/score/InstalledManifest";

import { countModuleGraphLines } from "#src/services/dependencies/score/countModuleGraphLines";
import { createTempDirectorySync } from "@esposter/shared-node/cache";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(countModuleGraphLines, () => {
  const TEST_PREFIX = "score-";
  const TEST_FILENAME = "index.js";
  const CHILD_FILENAME = "a.js";
  const EXTENSIONLESS_FILENAME = "b.js";
  const MINIFIED_FILENAME = "c.min.js";
  const manifest: InstalledManifest = { exports: { ".": { import: `./${TEST_FILENAME}`, require: "./index.cjs" } } };
  let directory: string;

  beforeEach(() => {
    directory = createTempDirectorySync(TEST_PREFIX);
    // The entry reaches its child by an explicit path, an extensionless one and a minified copy, while the declarations
    // And the CJS build beside it are never reached
    writeFileSync(
      join(directory, TEST_FILENAME),
      `import { a } from "./${CHILD_FILENAME}";\nimport "./b";\nimport "./${MINIFIED_FILENAME}";\n`,
    );
    writeFileSync(join(directory, CHILD_FILENAME), "export const a = 0;\n");
    writeFileSync(join(directory, EXTENSIONLESS_FILENAME), "export const b = 0;\n");
    writeFileSync(join(directory, MINIFIED_FILENAME), "export const c=0;\n");
    writeFileSync(join(directory, "index.d.ts"), "export declare const d: number;\n");
    writeFileSync(join(directory, "index.cjs"), 'require("./a.js");\n');
  });

  afterEach(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  test("sums the non-blank lines of each module the entry reaches once, leaving out the minified copy", () => {
    expect.hasAssertions();

    expect(countModuleGraphLines(directory, manifest)).toBe(5);
  });

  test("reads the default condition of an exports root that names neither import nor require", () => {
    expect.hasAssertions();

    expect(
      countModuleGraphLines(directory, { exports: { default: `./${TEST_FILENAME}`, types: "./index.d.ts" } }),
    ).toBe(5);
  });
});
