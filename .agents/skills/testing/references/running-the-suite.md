# Running the Suite and Reading Its Failures

Read when narrowing a run by name or path, or when CI reports a failure a targeted run does not produce. **The full run itself belongs to CI** — running it locally is banned ("Scoping a local run", on this page), so this page is the flags a narrowed run takes and the failures CI reports back, not how to reproduce them by sweeping everything.

## What only the full parallel run catches

A green targeted run can hide **collateral damage from shared global state**. A sweep or mutation that is safe on an isolated, serial resource (a per-key cache dir) is catastrophic on a shared, concurrent one (the global `os.tmpdir()`, a shared registry): it deletes or corrupts a live sibling test's state. Treat any "another test's temp vanished" failure as your own regression, never flakiness. The same holds the other way round: a test that fabricates entries in a folder other suites' code also scans or reaps gives the code under test a root of its own, by mocking the constant that names it (`removeAbandonedEntries.test.ts` does for `TEMPLATE_ROOT`), and asserts on the path the code reports, never on a count read back from the shared folder, where a sibling's or an earlier process's leftover is counted as the test's own.

This is the one risk of _this_ page's kind — collateral damage a green targeted run cannot show you — and it is bounded: it only applies to a change that writes to a process-global resource. It is not the only thing a targeted run misses; an unselected caller or integration path is missed too, and CI is what covers those. When a change does that, name the suites sharing that resource as extra path arguments rather than running everything — and otherwise let CI be the one to find it.

## A full-run timeout is not automatically a regression

Heavy seeded tests can blow the default timeout purely from full-suite parallel load. Rerun the file in isolation first: if it passes comfortably there and CI is green, leave it alone — **never** bump `testTimeout` or add a per-test `{ timeout }` to paper over machine load.

The inflation is not marginal, so a duration read off the full run says nothing about the test that produced it. A run spawns a worker per file and the repository has far more files than the machine has cores, so every heavy file — a suite that seeds a Miniflare database, a snapshot over a parsed corpus, a compression suite — costs the better part of an order of magnitude more there than alone, and a test that takes a fraction of a second on its own can fail the default timeout. Nothing about such a test is slow; it is starved. The setting that exists for this — the shared `hookTimeout` — is the bound a Miniflare database boot needs while the rest of the suite competes for cores, and it is the exception to the rule in "A full-run timeout is not automatically a regression", on this page, not licence for a second.

## Runner settings

`fsModuleCache` and `clearMocks` are Vitest's own defaults, so the shared configuration does not restate them. The module cache persists transforms to `node_modules/.vitest-cache` across reruns and processes. Vitest keys an entry on the file and the resolved config, and Nuxt adds its auto-imports, components and keyed functions to that key, so a moved composable re-keys its callers; CI's coverage shards restore one copy, which a selected run saves (`openspec/specs/architecture/ci-caches/design.md`). A transform that still reads stale is a key Nuxt misses: delete `node_modules/.vitest-cache` and rerun.

**`isolate: false` does not go on, per project or globally** (`SKILL.md`, Settled). Vitest's own hint advertises it on every run and the whole-`packages` saving looks decisive. It is not: measured project by project, the packages that survive it come out level — the entire apparent gain belongs to `vue-phaserjs`, the one that **fails** under it, and fails for the reason isolation exists: it boots one Phaser game per process. Buying the setting back would mean a reset hook per piece of shared state — custom scaffolding in exchange for nothing measurable. Re-propose it only with a per-project measurement showing a win. Vitest's own estimate in CI's shard logs agrees: a few percent of a shard, against a suite whose long pole is one slow file rather than worker startup.

**A shard is as slow as its slowest file.** The default reporter prints each file's duration in CI's log, and ranking them is the first read on a slow run: one file holding most of a shard is a bug in that file, not a runner setting.

## Environment

Tests run on Windows: `apps/web/configuration/modules.ts` allowlists a minimal set of Nuxt modules under `process.env.VITEST`, so a test needing an excluded module adds it to that branch.

Every runner reads the host: root `pnpm test`, `pnpm test:packages` and a package's own `pnpm test` all invoke vitest natively, so `process.platform` reads `win32` on a Windows host and a test gated on it selects the Windows case.

## Narrowing a run: `-t` and `-u`

- **`-t "name"` is not a scope — pass paths as well.** A name filter picks which tests _execute_; every test file in range is still collected, transformed and imported first, so `-t` alone spends a full suite's startup to run a handful of assertions. Whenever a run is narrowed by name — a name filter such as `-t "parse"` on a package's tests is the common case — narrow it by path in the same command. The bundle-size record is checked by its own path, `pnpm -C scripts exec vitest run src/workspace/packages/bundleSizes.test.ts` (`references/bundle-size.md`).

## Probing one test alone

A test's own duration is read from its file run alone, with the JSON reporter writing each test's `duration` in milliseconds to a file outside the repo:

`pnpm test <file> --run --fileParallelism=false --reporter=json --outputFile=<path>`

Each entry under `testResults[].assertionResults` carries its `title` and `duration`. `--fileParallelism=false` keeps other files off the cores, so the reading is free of the contention `timeouts.md` warns about. It is a probe only: it locates where a file's time goes, and what a timeout rests on is in `timeouts.md` step 1 and the `bench` skill.

## Scoping a local run

- **`apps/web`'s test script builds the packages first.** Its `test` script is `vp run -w build:packages && vitest`, so every `pnpm test <paths> --run` there builds the workspace packages before vitest starts, which is the cost of a narrowed run in that package. A bare `vitest` skips the build and reads whatever stale output the packages hold, so it is never the substitute.
- **Never run the full suite locally** — `pnpm test <paths> --run` with the paths the change touched, and `-u` only when refreshing a snapshot on purpose. CI is the regression net and shards it across runners; a local run answers one question about one change. The scope is what the diff touched: the files changed, their direct consumers, and any suite whose snapshots the change moves — when unsure whether a distant suite is affected, name it in the same invocation rather than widening to everything, since a second path argument costs seconds and the full sweep costs the session.
