import type { ResolvedConfig } from "vite";

import {
  AUTO_IMPORT_DECLARATIONS_FILE,
  autoImportDeclarationsPlugin,
} from "#src/services/autoImportDeclarationsPlugin";
import { TEST_FILENAME } from "#src/services/fixtureConstants.test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

describe(autoImportDeclarationsPlugin, () => {
  let root = "";

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), TEST_FILENAME));
  });

  afterEach(() => {
    rmSync(root, { force: true, recursive: true });
  });

  // Runs the plugin's build start over the vue preset with the given ignored names, and returns what it wrote. The root
  // Vitest run loads a package's config as a project from the repository root, so the working directory is not the
  // Package's folder there, and only Vite's resolved root is, which is where the file is read back from
  const writeDeclarations = async (ignored: string[]): Promise<string> => {
    const { buildStart, configResolved } = autoImportDeclarationsPlugin(["vue"], ignored);
    (configResolved as (config: ResolvedConfig) => void)({ root } as ResolvedConfig);
    await (buildStart as () => Promise<void>)();

    return readFileSync(join(root, AUTO_IMPORT_DECLARATIONS_FILE), "utf8");
  };

  // `shallowRef` is kept beside the ignored name, so the file is shown to hold the preset rather than to be empty
  test("an ignored name is left out of the declarations", async () => {
    expect.hasAssertions();

    const declarations = await writeDeclarations(["ref"]);

    expect(declarations).toContain("const shallowRef:");
    expect(declarations).not.toContain("const ref:");
  });
});
