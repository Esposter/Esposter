import type { RunTasks } from "#vite/models/RunTasks";

import {
  BUILD_HOOK_GENERATED_PATTERNS,
  PACKAGE_BUILD_WRITTEN_PATTERNS,
  PACKAGE_REWRITTEN_PATTERNS,
  PACKAGES_DIRECTORY,
  PARITY_BUILD_PATTERN,
} from "#vite/services/constants";
import { createBuildCache } from "#vite/services/createBuildCache";
import { getScriptTaskName } from "#vite/services/getScriptTaskName";
import { readScriptTasks } from "#vite/services/readScriptTasks";
import { WORKSPACE_PROJECTS } from "#vite/services/workspaceProjects";

// The libraries alone: the app's build is uncached, since its output directory is absent from a fresh checkout and a
// Recorded run could never replay there
const packageProjects = WORKSPACE_PROJECTS.filter(({ workspace }) => workspace === PACKAGES_DIRECTORY);
const PARITY_PROJECT_PATH = `${PACKAGES_DIRECTORY}/genshin-world`;
// Each package with a build script is a task of its own, ordered after the builds of the workspace packages it
// Depends on, so an edit rebuilds that package and the ones downstream while the rest replay
const buildTaskNameMap = new Map(
  packageProjects.map(({ directory, manifest }) => [manifest.name, getScriptTaskName("build", directory)]),
);
const packageBuildTasks = readScriptTasks("build", packageProjects, (project) => ({
  cache: createBuildCache(
    project.path,
    [...PACKAGE_REWRITTEN_PATTERNS, ...BUILD_HOOK_GENERATED_PATTERNS],
    [...PACKAGE_BUILD_WRITTEN_PATTERNS, ...BUILD_HOOK_GENERATED_PATTERNS],
  ),
  dependsOn: [
    project.manifest.dependencies,
    project.manifest.devDependencies,
    project.manifest.optionalDependencies,
    project.manifest.peerDependencies,
  ]
    .flatMap((dependencies) => Object.keys(dependencies ?? {}))
    .flatMap((dependencyName) => buildTaskNameMap.get(dependencyName) ?? []),
}));

export const BUILD_TASKS: RunTasks = {
  ...Object.fromEntries(packageBuildTasks),
  // The libraries as a set: the per-package tasks do the caching, so this one only orders them
  "build:packages": {
    cache: false,
    command: 'echo "every package built"',
    dependsOn: packageBuildTasks.map(([taskName]) => taskName),
  },
  // The parity page's production build, which `genshin:parity load` measures, cached as a package's is: a load run
  // Replays it while nothing the page reads has moved. The world package is built first, as the page imports it
  "build:parity": {
    cache: createBuildCache(PARITY_PROJECT_PATH, PACKAGE_REWRITTEN_PATTERNS, [PARITY_BUILD_PATTERN]),
    command: "pnpm build:parity",
    cwd: PARITY_PROJECT_PATH,
    dependsOn: [getScriptTaskName("build", "genshin-world")],
  },
};
