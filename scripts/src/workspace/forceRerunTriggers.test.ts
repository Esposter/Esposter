import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { LOCKFILE, WORKSPACE_FILE } from "@esposter/configuration/constants";
import { join, matchesGlob } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, test } from "vitest";

describe("forceRerunTriggers", () => {
  // No test imports these files, so a `--changed` run that selected by imports alone would run nothing on a dependency
  // Bump. Only the root configuration reads the option, which is why the test loads it
  test("a lockfile change runs every test", async () => {
    expect.hasAssertions();

    const { default: configuration } = (await import(
      pathToFileURL(join(REPOSITORY_ROOT, "vitest.config.ts")).href
    )) as { default: { test?: { forceRerunTriggers?: string[] } } };
    const triggers = configuration.test?.forceRerunTriggers ?? [];

    expect(
      [LOCKFILE, WORKSPACE_FILE, ".node-version"].map((file) =>
        triggers.some((trigger) => matchesGlob(join(REPOSITORY_ROOT, file), trigger)),
      ),
    ).toStrictEqual([true, true, true]);
  });

  // Vitest's default names the Vite and Vitest configs and not a tsdown build config, so a build-config-only push
  // Would select nothing while the app's client tests consume the `dist` that build rewrites
  test("a build configuration change runs every test", async () => {
    expect.hasAssertions();

    const { default: configuration } = (await import(
      pathToFileURL(join(REPOSITORY_ROOT, "vitest.config.ts")).href
    )) as { default: { test?: { forceRerunTriggers?: string[] } } };
    const triggers = configuration.test?.forceRerunTriggers ?? [];

    expect(
      ["packages/configuration/tsdown.config.ts", "apps/infra/tsdown.config.ts"].map((file) =>
        triggers.some((trigger) => matchesGlob(join(REPOSITORY_ROOT, file), trigger)),
      ),
    ).toStrictEqual([true, true]);
  });
});
