import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { LOCKFILE, WORKSPACE_FILE } from "@esposter/configuration/constants";
import { join, matchesGlob } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, test } from "vitest";

// No test imports these files, so a `--changed` run that selected by imports alone would run nothing on a dependency
// Bump. Only the root configuration reads the option, which is why the tests load it
const loadForceRerunTriggers = async () => {
  const { default: configuration } = (await import(pathToFileURL(join(REPOSITORY_ROOT, "vitest.config.ts")).href)) as {
    default: { test?: { forceRerunTriggers?: string[] } };
  };

  return configuration.test?.forceRerunTriggers ?? [];
};

describe("forceRerunTriggers", () => {
  test("a lockfile change runs every test", async () => {
    expect.hasAssertions();

    const triggers = await loadForceRerunTriggers();

    expect(
      [LOCKFILE, WORKSPACE_FILE, ".node-version"].map((file) =>
        triggers.some((trigger) => matchesGlob(join(REPOSITORY_ROOT, file), trigger)),
      ),
    ).toStrictEqual([true, true, true]);
  });

  // The tsdown build configs are named here for the reason vitest.config.ts gives beside the glob
  test("a build configuration change runs every test", async () => {
    expect.hasAssertions();

    const triggers = await loadForceRerunTriggers();

    expect(
      ["packages/configuration/tsdown.config.ts", "apps/infra/tsdown.config.ts"].map((file) =>
        triggers.some((trigger) => matchesGlob(join(REPOSITORY_ROOT, file), trigger)),
      ),
    ).toStrictEqual([true, true]);
  });
});
