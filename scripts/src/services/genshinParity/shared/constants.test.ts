import { PARITY_BUILD_DIRECTORY_NAME } from "#src/services/genshinParity/shared/constants";
import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { jsonDateParse } from "@esposter/shared";
import { DATA_ROOT, PARITY_FOLDER_NAME } from "@esposter/shared-node/cache";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test, vi } from "vitest";

// The scripts own the parity build folder's name, and the root's cache exclusion and the world package restate it.
// A rename on either side without the other would leave a stale exclusion or a build the measure does not read.
describe("parity build directory name", () => {
  test("the root cache exclusion names the folder the scripts read", () => {
    expect.hasAssertions();

    expect(readFileSync(join(REPOSITORY_ROOT, "vite/services/constants.ts"), "utf8")).toContain(
      `"${PARITY_BUILD_DIRECTORY_NAME}/**"`,
    );
  });

  test("the world package's parity build writes the folder the scripts read", () => {
    expect.hasAssertions();

    const worldManifest = jsonDateParse<{ scripts: Record<string, string> }>(
      readFileSync(join(REPOSITORY_ROOT, "packages/genshin-world/package.json"), "utf8"),
    );

    expect(worldManifest.scripts["build:parity"]).toContain(`--outDir ${PARITY_BUILD_DIRECTORY_NAME} `);
  });
});

describe("parity directory", () => {
  // An empty GENSHIN_PARITY_DIRECTORY is no directory: the default is read, as the fleet's reader reads it, rather than
  // A relative path every parity output would be written under
  test("an empty GENSHIN_PARITY_DIRECTORY falls back to the default folder", async () => {
    expect.hasAssertions();

    vi.stubEnv("GENSHIN_PARITY_DIRECTORY", "");
    vi.resetModules();
    const { PARITY_DIRECTORY } = await import("#src/services/genshinParity/shared/constants");

    expect(PARITY_DIRECTORY).toBe(join(DATA_ROOT, PARITY_FOLDER_NAME));
  });
});
