import { LERNA_FILE } from "#src/services/package/new/constants";
import { PACKAGE_JSON_FILENAME, REPOSITORY_ROOT } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { readWorkspacePackageDirectories } from "#src/services/shared/readWorkspacePackageDirectories";
import { parseWorkspacePackageGlobs } from "@esposter/configuration";
import { WORKSPACE_FILE } from "@esposter/configuration/constants";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";

/**
 * `lerna.json` has to repeat the workspace globs because lerna-lite reads neither `pnpm-workspace.yaml` nor a
 * `workspaces` field pnpm does not use — with no `packages` key it silently falls back to its own default,
 * `packages/*`, and versions only what that glob happens to reach. That is not a failure anyone sees: the release
 * runs green, publishes the libraries, and leaves every member outside `packages/` pinned at whatever version it
 * held the day it moved — which is exactly what the move to `apps/` did. So the repeat is enforced rather than
 * trusted, against the one file pnpm actually reads.
 */
describe("lernaPackages", () => {
  test("declare every workspace glob pnpm does", () => {
    expect.hasAssertions();

    const { packages } = parseMachineJson<{ packages: string[] }>(
      readFileSync(resolve(REPOSITORY_ROOT, LERNA_FILE), "utf8"),
    );

    expect(packages).toStrictEqual(
      parseWorkspacePackageGlobs(readFileSync(resolve(REPOSITORY_ROOT, WORKSPACE_FILE), "utf8")),
    );
  });

  // Lerna runs in fixed mode: one version for every member, which a release bumps together. A member created with any
  // Other version is released at that version and stays off the shared line
  test("version every workspace member at lerna's one version", () => {
    expect.hasAssertions();

    const { version } = parseMachineJson<{ version: string }>(
      readFileSync(resolve(REPOSITORY_ROOT, LERNA_FILE), "utf8"),
    );
    const offVersionDirectories = readWorkspacePackageDirectories(REPOSITORY_ROOT).filter(
      (packageDirectory) =>
        parseMachineJson<{ version: string }>(
          readFileSync(resolve(REPOSITORY_ROOT, packageDirectory, PACKAGE_JSON_FILENAME), "utf8"),
        ).version !== version,
    );

    expect(offVersionDirectories).toStrictEqual([]);
  });
});
