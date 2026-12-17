import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { readPackageManifest } from "@esposter/configuration/read-package-manifest";
import { readWorkspacePackageDirectories } from "@esposter/configuration/read-workspace-package-directories";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, test } from "vitest";

// The tasks `vite.config.ts` generates from the workspace's manifests, which `openspec/specs/architecture/vite-plus`
// Describes. The expected sets come from the manifests read here, so a project the generator stopped covering fails
const { default: configuration } = await import(pathToFileURL(join(REPOSITORY_ROOT, "vite.config.ts")).href);

describe("runTasks", () => {
  const tasks = configuration.run.tasks;
  const projects = readWorkspacePackageDirectories(REPOSITORY_ROOT).map((path) => ({
    directory: basename(path),
    path,
    scripts: readPackageManifest(join(REPOSITORY_ROOT, path)).scripts ?? {},
  }));

  test("every project with a typecheck script has a cached leaf, which the typecheck aggregate runs", () => {
    expect.hasAssertions();

    const taskNames = projects
      .filter(({ scripts }) => scripts.typecheck)
      .map(({ directory }) => `typecheck:${directory}`);

    expect(taskNames.filter((taskName) => !tasks[taskName]?.cache)).toStrictEqual([]);
    expect(tasks.typecheck.dependsOn).toStrictEqual(expect.arrayContaining(taskNames));
  });

  test("every package with a build script has a cached build, which build:packages orders", () => {
    expect.hasAssertions();

    const taskNames = projects
      .filter(({ path, scripts }) => path.startsWith("packages/") && scripts.build)
      .map(({ directory }) => `build:${directory}`);

    expect(taskNames.filter((taskName) => !tasks[taskName]?.cache)).toStrictEqual([]);
    expect(tasks["build:packages"].dependsOn).toStrictEqual(taskNames);
  });

  test("a workspace task restores build outputs under the package it builds", () => {
    expect.hasAssertions();

    expect(tasks["build:db-schema"].cache.output).toStrictEqual(
      expect.arrayContaining([
        { base: "workspace", pattern: "packages/db-schema/dist/**" },
        { base: "workspace", pattern: "packages/db-schema/src/index.ts" },
        { base: "workspace", pattern: "packages/db-schema/src/generated/schema.ts" },
      ]),
    );
    expect(tasks["build:parity"].cache.output).toContainEqual({
      base: "workspace",
      pattern: "packages/genshin-world/parity-build/**",
    });
  });
});
