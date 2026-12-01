import type { CachePattern } from "#vite/models/CachePattern";

import { CacheBase } from "#vite/models/CacheBase";

// The repository root, which every task's patterns and `cwd` are relative to. Read from this file's own location, since
// `vp run -w` from a package (the app's `pnpm dev`) loads the config with that package as the working directory
export const ROOT_URL: URL = new URL("../../", import.meta.url);

export const PACKAGES_DIRECTORY = "packages";
// The oxlint pass the lint checks run, the packages check appending the path it lints
export const OXLINT_COMMAND = "vp lint --debug=timings --format=default --disable-nested-config";
// The state pnpm writes on every install and every run, which no build's result depends on.
// The dependencies themselves are traced file by file.
// Each run writes a `_tmp_<pid>_<hash>` temporary into the workspace root, beside the package it runs in.
// It renames or removes that temporary before the run ends, so the pattern names the root and not a package.
export const PNPM_STATE_PATTERNS: CachePattern[] = [
  "!**/node_modules/.pnpm-task-run-state-v1/**",
  "!node_modules/.pnpm-workspace-state-v1.json",
  { base: CacheBase.Workspace, pattern: "!_tmp_*" },
];
// The files every task tracks: its reads traced automatically, less the pnpm state no result depends on
export const AUTO_TRACKED_PATTERNS: CachePattern[] = [{ auto: true }, ...PNPM_STATE_PATTERNS];
// The root project's incremental build state.
// `tsrs` would write it beside the root tsconfig, where every package build's listing of the workspace root names it.
// So the check keeps it under `node_modules/.cache` instead.
export const ROOT_TSBUILDINFO_PATH = "node_modules/.cache/tsrs/root.tsbuildinfo";
// The files a package's own build writes, relative to the package: its dist and its generated barrels and auto-imports.
// They are declared as outputs, since automatic write tracking can leave a build's files out of its archive.
// A replay restores only what the archive holds, so a declared glob archives each file that exists when the task ends.
export const PACKAGE_BUILD_WRITTEN_PATTERNS: string[] = [
  "auto-imports.d.ts",
  "dist/**",
  "src/components/index.ts",
  "src/index.ts",
];
// The parity page's production build, written into the world package by `build:parity`
export const PARITY_BUILD_PATTERN = "parity-build/**";
// The files a package's build rewrites, or another task writes into the package, relative to the package.
// The package's build writes its barrels, so both are rewritten.
// A task that reads a file it also rewrites is one `vp` refuses to cache.
export const PACKAGE_REWRITTEN_PATTERNS: string[] = [
  ...PACKAGE_BUILD_WRITTEN_PATTERNS,
  // A tool's own cache, which a build writes into the package's `node_modules` and nothing reads back as an input
  "node_modules/.cache/**",
  PARITY_BUILD_PATTERN,
];
// The generated sources a package's own build hook rewrites: db-schema's registry and genshin-world's kit map.
// Its enemy kind map too. Only the package build excludes them, since the parity page reads the kit map and the lock.
export const BUILD_HOOK_GENERATED_PATTERNS: string[] = [
  "src/generated/characterKitMap/**",
  "src/generated/enemyKindMovesLoaderMap/**",
  "src/generated/relations.ts",
  "src/generated/schema.ts",
];
