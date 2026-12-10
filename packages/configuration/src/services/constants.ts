// The agent tree is stored once here. `.claude` is a symlink alias pointing at it, so Claude Code resolves its skills
// And settings while every tool reads the real path — globbers follow directory symlinks, so a repo-wide walk that did
// Not ignore the alias would enumerate the whole tree twice under two names.
export const AGENT_DIRECTORY = ".agents";
// The alias itself. Only a tool that follows directory symlinks has to ignore it: this is done by the root
// TypeScript program and by oxlint, but not by oxfmt or VS Code's search.
export const AGENT_ALIAS_DIRECTORY = ".claude";
// Agent tools run `git worktree add` into `<agent tree>/worktrees/<name>/`, so a live worktree is a full second copy of
// This monorepo nested inside it. Every repo-wide walk — the root tsconfig program, the oxlint ignore list, and
// Each of oxfmt and git itself — has to exclude it, or each one traverses the whole repo once
// More per live worktree: diagnostics reported at paths belonging to another branch, another branch's files rewritten
// By a format run, and a checkout listed as untracked. The agent harness only ever hides these from git through the
// Machine-local `.git/info/exclude`, which no clone, CI runner or non-git tool sees, so the exclusion is stated in
// Each tool's own configuration. The formatter's, in this package, and the root oxlint config import it; `.gitignore`
// Has no imports, so it repeats the literal and is pinned against this constant by
// `scripts/src/workspace/agents/agentDirectories.test.ts`.
export const AGENT_WORKTREES_DIRECTORY: string = `${AGENT_DIRECTORY}/worktrees`;
// Path prefixes a hand-written citation may use relative to `apps/web` instead of the repository root — the
// Design pages' Key Files tables write them, so the citations suite resolves them and the citation sync rewrites them.
export const APP_RELATIVE_PREFIXES = ["app/", "configuration/", "public/", "scripts/", "server/", "shared/"] as const;
export const DISTRIBUTION_DIRECTORY = "dist";
// Where a package with a server build writes it: inside `dist`, so the client build's clean leaves it alone
export const SERVER_BUILD_DIRECTORY: string = `${DISTRIBUTION_DIRECTORY}/server`;
// Where the coverage shards find the durations the last run recorded, merged over every shard by CI
export const TEST_TIMINGS_PATH = ".vitest/timings.json";
// Where each shard's own record goes, under its shard number, before CI merges them into `TEST_TIMINGS_PATH`
export const TEST_SHARD_TIMINGS_DIRECTORY = ".vitest/timings";
// The stylesheet unbundled builds join all chunks' CSS into: the merge plugin rewrites it, the server build drops it
export const STYLESHEET_BUNDLE_NAME = "style.css";
// A request for a stylesheet: a `.css` file, or a component's style block, whose request ends in `lang.css`
export const STYLESHEET_REQUEST_REGEX: RegExp = /\.css(?:\?|$)/u;
// The export condition under which a package resolves to its own TypeScript source rather than its build.
// Every tool that can read source opts into it — the tsconfig preset, the shared Vitest config — while Node's
// Own loader knows nothing about it and falls through to `dist`, which is what keeps a workspace package
// Loadable by anything that runs a `dist` directly.
//
// `source` is the ecosystem's spelling for exactly this: Parcel and Metro both resolve it, and it is what a
// Workspace-source condition is called wherever one exists. A repo-namespaced name would only be worth its
// Ugliness if the condition could reach a stranger, and it cannot — tsdown writes a `dist`-only map into
// `publishConfig.exports`, so nothing published carries a source arm for someone else's resolver to match.
export const SOURCE_CONDITION = "source";
// A file that is neither listed by a barrel nor compiled by a build program: a test, a type test, a benchmark, a
// Fixture a test or a preview renders with, a test component (`*.test.vue`) a test mounts, or a reference recording
// Where a component's data came from.
// The barrel generator reads this list, and `tsconfig.build.base.json` repeats it as the excludes of the one
// Declaration program loaded from a tsconfig's file list — JSON with no import mechanism, so `constants.test.ts` is
// The only thing holding that copy to this one. Drift is silent: that program compiles every test again.
export const NON_SOURCE_SUFFIXES = [
  ".bench.ts",
  ".fixture.ts",
  ".reference.ts",
  ".test-d.ts",
  ".test.ts",
  ".test.vue",
  ".typebench.program.ts",
  ".typebench.ts",
] as const;
// A browser test runs in its package's browser suite alone (`vitest.browser.config.ts`), so the default run
// Starts no browser.
export const BROWSER_TEST_GLOB = "**/*.browser.test.ts";
// `pnpm`'s workspace manifest, at the repository root — the one list of members every tool that runs across the
// Workspace derives its own from, since a copy is a member the tool silently stops covering the day one is added.
// `pnpm` parses it at the start of every command, so a resolver handed a checkout where it still holds conflict
// Markers is told to resolve it before anything else (`git` skill)
export const WORKSPACE_FILE = "pnpm-workspace.yaml";
// `pnpm`'s lockfile at the repository root. The scripts that resolve or read it and the mock database's template key
// Name it here, so a rename is one edit rather than a literal per consumer
export const LOCKFILE = "pnpm-lock.yaml";
// The binding name the Worker gives its D1 database, which the generated `wrangler.json` names and the mock binds too
export const CORE_BINDING = "CORE";
// The barrel every package with a source tree writes at the top of `src`, and the folder of Vue components it reads
// From
export const BARREL_FILE = "index.ts";
// The folder under a package holding its source, which every `source` arm of its exports map starts in
export const SOURCE_DIRECTORY_NAME = "src";
// The folder under `src` a package keeps its private modules in. No barrel lists a module under it, so it is private by
// Convention: a module beside the folder, outside it, is listed as before
export const INTERNAL_DIRECTORY = "internal";
export const COMPONENTS_DIRECTORY = "components";
// The separators and case humps a component's path splits into words on, as Nuxt's `splitByCase` splits it: a capital
// Starts a word after any other character, and the last capital of an acronym starts one before a lowercase letter
export const WORD_BOUNDARY_REGEX: RegExp = /[./_-]|(?<=[^A-Z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/u;
// The `.client`, `.server`, `.global` and `.island` suffixes Nuxt drops from a component's file name before naming it
export const COMPONENT_MODE_SUFFIX_REGEX: RegExp = /(?:\.(?:client|server))?(?:\.global|\.island)*$/u;
// The app's migrations, one folder per database under it, from the repository root. The Drizzle config writes them
// There, and the mock database and the dev seed read them from there, so the three cannot disagree on where a migration
// Is
export const DATABASE_MIGRATIONS_DIRECTORY = "apps/web/server/db/migrations";
// A leading dot on a folder name in an output path, such as the `.pnpm` folder pnpm keeps its packages in
export const HIDDEN_FOLDER_REGEX: RegExp = /(?<![^/])\.(?=\w)/gu;
// The peer suffix of a vendored package's folder, such as `_vue@3.5.45_typescript@6.0.3` after `vize@0.715.0`,
// Which pnpm keeps whole on Linux and shortens to a hash on Windows
export const PNPM_PEER_SUFFIX_REGEX: RegExp = /(?<folder>vendor\/pnpm\/@?[^/@]+@[^/_]+)_[^/]*/gu;
// A package in pnpm's global virtual store, which every checkout links from: the store keeps it at
// `links/<scope>/<name>/<version>/<hash>/node_modules/<name>` under the machine's own pnpm store, outside the
// Repository, and `@` is the scope of an unscoped package. Matched through its `node_modules` folder, so the one
// Package maps to the same output folder on every machine
export const GLOBAL_STORE_PACKAGE_REGEX: RegExp =
  /^.*?links\/(?<scope>@[^/]*)\/(?<name>[^/]+)\/(?<version>[^/]+)\/[^/]+\/node_modules\//u;
// The line rolldown writes above a copied CommonJS module, naming its path relative to the output file. A module in a
// Store is named through the store's own folders, so the line names the machine that built it
export const MODULE_PATH_COMMENT_REGEX: RegExp = /^\/\/ (?:\.\.\/)+[^\n]*node_modules\/[^\n]*\n/gmu;
