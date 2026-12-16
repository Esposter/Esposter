import type { RunTasks } from "#vite/models/RunTasks";

import { OXLINT_COMMAND, PACKAGES_DIRECTORY, ROOT_TSBUILDINFO_PATH } from "#vite/services/constants";
import { createTask, TRACED_CACHE } from "#vite/services/createTask";
import { readScriptTasks } from "#vite/services/readScriptTasks";
import { readWorkspaceProjects } from "#vite/services/readWorkspaceProjects";

// Each project's own `typecheck` script is a task of its own, so an edit rechecks the projects whose reads it changed
// And the rest replay. What a project reads of its siblings is traced, not declared, so a new project or a new
// Dependency needs no edit here. No leaf is ordered after a build: CI hands the checks the packages' builds as an
// Artifact, and a leaf that ran them would rebuild every library on a branch the remote cache holds none for
const getTypecheckTask = () => ({ cache: TRACED_CACHE });
const projects = readWorkspaceProjects();
const packageTypecheckTasks = readScriptTasks(
  "typecheck",
  projects.filter(({ workspace }) => workspace === PACKAGES_DIRECTORY),
  getTypecheckTask,
);
const otherTypecheckTasks = readScriptTasks(
  "typecheck",
  projects.filter(({ workspace }) => workspace !== PACKAGES_DIRECTORY),
  getTypecheckTask,
);
const typecheckTasks = [...packageTypecheckTasks, ...otherTypecheckTasks];
// The checks are cached leaves, each traced like a build: a tree no leaf's reads changed in replays its verdict.
// A check that is one tool pass over the whole repository is one leaf. A script every project declares is one leaf per
// Project, generated from the manifests, so the cache follows the workspace graph.
// A file a leaf reads and rewrites, such as a generated declaration or a build info, is traced like any other.
// Such a file is restored on a cache hit.
// The aggregates over the leaves are uncached.
// So an aggregate with no inputs of its own never replays a verdict no leaf produced.
// Every leaf runs even after one fails, since `dependsOn` runs them all where `&&` stops at the first.
// A red check hides none.
export const CHECK_TASKS: RunTasks = {
  "format:check": {
    cache: false,
    command: 'echo "every format check ran"',
    dependsOn: ["format:check:oxfmt", "format:check:vue"],
  },
  "format:check:oxfmt": createTask("vp fmt --check"),
  // The components are vize's to format, and oxfmt ignores them
  "format:check:vue": createTask('vize fmt --check "**/*.vue"'),
  lint: {
    cache: false,
    command: 'echo "every lint check ran"',
    dependsOn: ["lint:oxlint", "lint:vue", "lint:unused", "lint:workflows"],
  },
  // The fixers write the same files, so they run in order: `&&` rather than `dependsOn`, which runs in parallel
  "lint:fix": { cache: false, command: "vp run lint:fix:oxlint && vp run lint:fix:vue" },
  "lint:fix:packages": { cache: false, command: "vp run lint:fix:packages:oxlint && vp run lint:fix:packages:vue" },
  "lint:oxlint": createTask(OXLINT_COMMAND),
  "lint:packages": {
    cache: false,
    command: 'echo "every packages lint check ran"',
    dependsOn: ["lint:packages:oxlint", "lint:packages:vue"],
  },
  "lint:packages:oxlint": createTask(`${OXLINT_COMMAND} packages`),
  "lint:packages:vue": createTask('vize lint "packages/**/*.vue"'),
  "lint:unused": createTask("knip"),
  // The template pass: oxlint reads only a component's script, so vize lints each component's template
  // @TODO: https://github.com/ubugeeei-prod/vize/issues/7005 — fold this pass into oxlint
  // Once oxlint-plugin-vize lints a component with no script and a pass through it is no slower
  "lint:vue": createTask('vize lint "**/*.vue"'),
  "lint:workflows": createTask("actionlint -shellcheck= -pyflakes="),
  typecheck: {
    cache: false,
    command: 'echo "every typecheck ran"',
    dependsOn: ["typecheck:root", ...typecheckTasks.map(([taskName]) => taskName)],
  },
  ...Object.fromEntries(typecheckTasks),
  // The libraries alone, which `release:gate` runs after `build:packages`: their types are read from the `dist` and the
  // Barrels that build writes
  "typecheck:packages": {
    cache: false,
    command: 'echo "every packages typecheck ran"',
    dependsOn: packageTypecheckTasks.map(([taskName]) => taskName),
  },
  "typecheck:root": createTask(`tsrs --fast --tsBuildInfoFile ${ROOT_TSBUILDINFO_PATH}`),
};
