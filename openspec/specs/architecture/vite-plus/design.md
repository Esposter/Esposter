# Vite+

[Vite+](https://viteplus.dev) is the Vite team's toolchain behind one `vp` entry point: a cached task runner, a runtime and package-manager manager, and built-in commands over Vite, Vitest, Oxlint, Oxfmt, Rolldown and tsdown. This repository takes the jobs nothing else here did well — **a task cache keyed on what a command read, the runtime install, and one config every lint and format reader shares** — and leaves the test runner and the app's own commands where they are. Every tool keeps running from the binary the catalog installs.

## The task cache

The library builds and the checks run as tasks of the root `vite.config.ts`, which composes them from the modules in `vite/` — `format:check`, `lint`, `typecheck`, one `build:<directory>` per package, which `build:packages` orders, one `typecheck:<directory>` per project, and `build:parity` for the parity page — under `vp run`, which traces every file a task and its child processes open, probe or list, and replays the recorded run only when each still matches. A task replays only when every file its command read still matches the recorded run, and otherwise runs the command under the tracer again and records the new one:

```mermaid
flowchart TD
  T["vp run &lt;task&gt;"] --> M{"every file the recorded run read still matches?"}
  M -->|"yes"| R["replay the recorded outputs"]
  M -->|"no"| X["run the command under the tracer"]
  X --> C["record what it read and wrote"]
```

How CI carries the cache and why a hit needs the install are in [monorepo tooling](../monorepo-tooling/design.md) under `## CI job shape`. Tasks are cached by default, so no `--cache` flag is written; it exists to cache a plain script. The same tasks cache locally, natively on a Windows host: an unchanged `vp run build:packages` replays in seconds where it builds in a minute.

**A cached command is a task, never a script.** A script carries no cache settings, and a task may not share a script's name, so a script that needs caching moves into a task under its own name and the script is deleted — `build:packages`, `lint` and `typecheck` are `vp run <name>`, and so are the leaves those aggregates run (`lint:oxlint`, `typecheck:web` and the rest, each with its own command). The aggregates stay uncached, since one with no inputs of its own would replay a verdict no leaf produced, so the cache lives on the leaves. Every leaf is cached, `typecheck:web` included: its check reads and writes across `apps/web/.nuxt`, and `vp` traces what it read, so it replays only when nothing it read changed. A task that writes nothing anyone reads keeps no outputs, so its replay restores nothing and is the verdict alone.

**Every check and build is a cached task; a script stays a script only for its effect or a fresh reading, and the app build is the one build below that cannot replay.** A task costs one entry in a map the tracer keeps right, and a replay is as good as a run whenever the command's result depends on nothing but files the tracer sees, so the cost is never weighed command by command. A command stays a plain script when it is:

- **Run for its effect or a fresh reading** — `dev`, `release`, the `lint:fix` passes, and `bench:ci`, whose whole job is measuring again, so a replay would hand back an old measurement.
- **Reading what the tracer cannot see** — the network, a git remote, the clock.

`format:check` is a task by this rule, and a check that pays the install on a hit still saves its pass. Do not move it back to a script.

**Rejected: caching the app build.** A replay of `build:app` would have to restore the app's build output directory, which the build itself creates. A fresh CI checkout lacks it, while the recorded run's listing of `apps/web` names it, so the listing misses, and no sampled CI run replayed. Carrying the output would restore and save a large directory on every run, most of them a new commit that rebuilds anyway, to save only a rerun of an unchanged tree. The app build is therefore the call site `pnpm -C apps/web build`, uncached in CI, and not a task.

**Rejected: one `typecheck` task over every package.** It was `pnpm -r --parallel typecheck` as one leaf, so any edit anywhere missed the whole verdict and every package checked again, though a leaf package's edit reaches only itself and what reads it. Per-project leaves replay the rest.

**Rejected: generating `test` and `bench` leaves.** The generator would take either script name, but nothing it could cache qualifies. Every package's `test` is `vitest` in watch mode, which never ends, and the suite runs as one root run over the projects. `bench` measures again by design, and the browser suites need a browser and run on the nightly. A script that is a one-shot, repeatable check of traced files gains its leaves by being passed to `readScriptTasks` and nothing else.

**Rejected: caching the test and coverage shards with the task cache.** No shard replayed in a measured run, because a test's inputs are the whole app, so every commit changes them. The cost was a second task layer to keep.

**A script every project declares is one generated task per project.** `build` and `typecheck` are declared by almost every package, so no task for them is written by hand. `WORKSPACE_PROJECTS` reads each member and manifest once per config load through the reader the workspace tests use. Both task groups share that list. `readScriptTasks` makes one `<script>:<directory>` task of each member that declares the script, run as `pnpm <script>` in the member's folder. The flags a member needs stay in its own manifest. A new package, app or script folder gains its tasks by declaring the script, and nothing under `vite/` changes.

```mermaid
flowchart TD
  W["pnpm-workspace.yaml globs"] --> P["WORKSPACE_PROJECTS: shared members and manifests"]
  P --> S["readScriptTasks: one task per member declaring the script"]
  S --> B["build:&lt;directory&gt;, ordered after its dependencies' builds"]
  S --> T["typecheck:&lt;directory&gt;"]
  B --> A["build:packages"]
  T --> Z["typecheck"]
```

The cache follows the workspace graph without a graph written for it. A build is ordered after the builds of the workspace packages its manifest names, so an edit rebuilds the package and everything downstream. A typecheck is ordered after nothing, since it is keyed on what it read: a typecheck that reads a sibling's source misses when that source changes, and one that never touched it replays. A typecheck leaf is no build's dependent because CI hands the checks the package builds as an artifact, and a leaf that ran them would rebuild every library on a branch the remote cache holds none for. A check that is one tool pass over the whole repository, such as the oxlint pass, stays one task, since splitting a pass that needs the whole program only repeats it. `scripts/src/workspace/ci/runTasks.test.ts` holds the generated sets to the manifests, and the one thing a task name can collide on, two folders of one name, throws when the config loads.

A run of many leaves takes `vp`'s concurrency limit, four tasks at a time, where `pnpm -r --parallel` started every package at once. The bound is the machine-efficiency design's. With `run.bail` disabled, independent tasks finish and cache successful results after another task fails. The failed task causes a nonzero exit, and its dependents are skipped.

**A file a task reads and rewrites is traced, not subtracted.** `vp` caches a task that reads and rewrites a file, and a replay restores that file from the task's outputs, so a check carries no list of the files it rewrites: each project's build info is read and written like any other file. The root check keeps its build info under `node_modules/.cache` rather than beside the root tsconfig, since every package build lists the workspace root and a new file there would miss them all. A package build subtracts its outputs from the inputs and declares them relative to the workspace root. The task's working directory controls where the command runs. Explicitly declaring the build output also captures generated files the command leaves untouched. pnpm's own install and run state is subtracted from every task, since no build's result depends on it and the dependencies themselves are traced file by file. That listing misses a temporary pnpm writes into the workspace root and removes before the run ends, which is why the run state's pattern names the root and not a package. A test pinning the list would restate the config, so none exists.

**A directory listing is fingerprinted by every name in it, and an input exclusion reaches it** ([vite-task 504](https://github.com/voidzero-dev/vite-task/issues/504), since fixed upstream). A generated file a fresh checkout lacks, such as a package build's `dist` or a generated barrel, is subtracted from the task's inputs, so it no longer makes every run miss, and nothing travels with the cache but the cache directory.

Every cached task is probed against this tree before it is trusted: a source edit, a content edit, a `.vue` edit, and a file created where a build looks for one must each miss the cache, and only a run that read nothing changed may replay. On Linux, [Vite+ 1.11](https://github.com/voidzero-dev/vite-plus/releases/tag/v1.11.0) traces dynamically and statically linked subprocesses and file access through direct system calls. Run the same probes for Linux native tools such as `tsrs` and `tsrs-lint` before relying on their cache entries. The edited file is one the task reads: the root project covers the root files and not `packages`, so an edit under a package misses nothing there and reads as a hit that proves nothing.

**A recorded run replays only where the listings it read still match.** The tracer fingerprints every name in each workspace folder a task lists, the `node_modules` and `dist` folders and the ignored files a build leaves included, so a cache moves between checkouts only where those listings match.

## Scripts run under `node`

Every TypeScript script runs under plain `node`: every source file is erasable (`erasableSyntaxOnly`), and every package, the web app included, reaches its own source through the subpath imports its manifest declares, so Node's own type stripping and resolution run it with no loader. `vpx` ships with `vite-plus`, which stays for tests, lint and builds; no script entry runs through it, which `scripts/src/workspace/packages/packageScripts.test.ts` holds, and the `package-scripts` skill's `references/typescript-scripts.md` owns the rule. The persona plugin runs its TypeScript under plain `node` the same way ([persona plugin](../../infra/claude-interface/persona-plugin/README.md)).

## One copy of every tool

`vite-plus` is a root dev dependency, and it depends on exact versions of Oxlint, Oxfmt, the Oxlint plugin API, tsrs and Vitest with its subpackages, each behind the catalog, and aliases `vite` to its own core build. Root `overrides` point every one of those at `catalog:`, and its `vite` takes the workspace's global `vite` override like every other dependent, so the lockfile resolves one version of each tool and `vp` runs on plain Vite. The catalog stays the one statement of every version and Renovate keeps bumping it. The cost is running the `vp` CLI a minor or two ahead of the tools it was released against; a release that starts depending on its core build's internals fails the cached tasks loudly, and the fix is narrowing the `vite` override to leave `vite-plus` out.

## One config, composed from a module per tool

`vite.config.ts` composes its blocks the way `nuxt.config.ts` composes `apps/web/configuration/`: `lint` is imported from `oxlint.config.ts`, `fmt` from `oxfmt.config.ts` (which hands on `@esposter/configuration/oxfmt`, where the generators read it too), and only `run` is written in place. The root lint and format scripts run `vp lint` and `vp fmt`, and the bare `oxlint` and `oxfmt` — the pre-commit hook's formatter and the editor — read the same two files, so every reader of a setting reads one object. `vize fmt`, which formats the components, reads the same `fmt` block with `vue.fmt` merged over it ([Two formatters](../lint-toolchain/design.md#two-formatters)). The built-in commands run the catalog's binaries, through the overrides above, so a lint run is the same pass whichever reader started it. The config imports its types from `vite-plus` and configures no bundler — the app builds through `nuxt build` from `apps/web/nuxt.config.ts`. Nuxt discourages a standalone `vite.config.ts`, but its check resolves from the app's own root, and this one sits at the workspace root above it, so the two config trees coexist with nothing warned about.

## The runtime

`vp env` provisions node and pnpm from the two pins the repository already keeps, `.node-version` and `packageManager`, through shims that replace Corepack; `pnpm update:node` writes the pin and hands the install to it. The procedure is the `dependency-updates` skill's (`references/updating-node.md`). CI is untouched: `pnpm/setup` reads the same two pins.

## What `vp` does not own

- **`vp test` as the runner** — [deferred](../../../deferred/architecture/vite-plus-test-runner/design.md), which records the compatibility checks and what would justify a CI switch.
- **`vp dev`, `vp build` and `vp migrate` for the app** — [deferred](../../../deferred/architecture/vite-plus-app-commands/design.md) while Nuxt owns the module graph.
- **A remote cache for developer machines** — upstream marks sharing with them work in progress. CI shares its task cache through a [remote cache](../ci-caches/design.md) already, and a developer's `vp run` stays on its local cache because the repository sets no endpoint in `vite.config.ts`.

## Key files

| File                                          | Role                                                                                                                            |
| :-------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `vite.config.ts`                              | composes the formatter, linter and `run` settings; the tasks themselves are in `vite/`                                          |
| `vite/*Tasks.ts`, `vite/services/`            | the hand-written checks, and the per-project build and typecheck tasks generated by `readScriptTasks` from `WORKSPACE_PROJECTS` |
| `pnpm-workspace.yaml`                         | the `vite-plus` catalog entry and the overrides that leave one copy of each tool                                                |
| `.github/actions/run-cached-task/action.yaml` | restores the task cache, runs the task, saves the cache when it executed                                                        |
| `scripts/src/updateNode/index.ts`             | pins node through `vp env pin` and cleans through `vp env clean`                                                                |

## Sources

- [Announcing Vite+ 1.0](https://voidzero.dev/posts/announcing-vite-plus-1-0) and the [Q3 plan](https://github.com/voidzero-dev/vite-plus/issues/2405) — what 1.0 bundles, and that its semver covers the CLI and config schema but not the bundled tools.
- [Vite+ cache guide](https://viteplus.dev/guide/cache), [run config](https://viteplus.dev/config/run) and [CI guide](https://viteplus.dev/guide/ci) — inputs inferred from what a command reads, tasks cached by default, and the CI shape.
- [Vite+ env guide](https://viteplus.dev/guide/env) — `vp env` resolving the node pin and `packageManager` per directory.
- [vite-task 504](https://github.com/voidzero-dev/vite-task/issues/504), [700](https://github.com/voidzero-dev/vite-task/issues/700) and [777](https://github.com/voidzero-dev/vite-task/issues/777) — directory listings and exclusions, the sandbox, and the previous Linux tracing limit.
