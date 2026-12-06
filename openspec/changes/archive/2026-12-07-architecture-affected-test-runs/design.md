# Affected test runs

A push runs the tests its changes can reach, using Vitest's own `--changed` against the last commit a CI run passed, and the whole suite runs once a night and on demand, so a push is judged in a fraction of the time and a break the selection cannot see is found within a day and handed to a session.

Built on [CI caches](../../specs/architecture/ci-caches/design.md) and the [CI job shape](../../specs/architecture/monorepo-tooling/design.md), whose test sharding, timings and required checks this change keeps almost whole.

## Goals

- **A push costs what it changed.** The tests a push runs fall from the whole suite to the files whose import graph reaches a changed file, on every branch, `ai/queue` and `main` included. A commit `main` receives from `ai/queue` is one a green run already tested, so its selection is empty.
- **Faster pushes and deploys.** The dev deploy waits on a green CI run on `ai/queue` and the production deploy on one on `main`, so a shorter run is a shorter wait for both.
- **Nothing homegrown.** Selection, its widening rules, the base commit and the coverage scope are each an existing Vitest option or an official action. The repository adds a base job, a few conditions in the workflow and a row in its resume report, and no planner.
- **The coverage report stays.** A push reports the coverage of the files it changed, and the nightly run reports the whole repository, both through the merge job that exists.
- **The suite still runs whole.** A nightly run tests every file, so what the selection cannot see is found within a day, and the release gate still tests the packages before anything ships.
- **A red is always owned.** A red nightly run is listed by the next `pnpm ai:resume` with the command that reads its failures, so a session fixes it on `ai/queue` and re-dispatches.

Not a goal: fewer checks. Lint, typecheck, format and the builds run on every push as before, and the required checks keep their names.

## How it works

```mermaid
flowchart TD
  PUSH["push to any branch"] --> BASE["Test Base job: git rev-list ∩ gh run list,<br/>nearest ancestor with a successful CI run"]
  BASE -->|found| CHANGED["each shard: vitest --changed base"]
  BASE -->|none found| WHOLE["each shard: every file"]
  CHANGED --> SEL{"changed file matches<br/>forceRerunTriggers?"}
  SEL -->|yes| WHOLE
  SEL -->|no| GRAPH["files whose import graph<br/>reaches a changed file"]
  GRAPH --> SHARDS["8 shards split by recorded duration"]
  WHOLE --> SHARDS
  SHARDS --> MERGE["Merge Coverage: report of the changed files"]
  MERGE -->|green| TESTED["this commit is now a tested ancestor"]
  TESTED --> BASE

  NIGHT["nightly schedule or dispatch"] --> EVERY["8 shards, every file, no --changed"]
  EVERY --> FULLMERGE["Merge Coverage: whole report,<br/>wake check, timings saved"]
  FULLMERGE -->|red| ROW["pnpm ai:resume row:<br/>the newest nightly run is red"]
  ROW --> FIX["a session fixes it on ai/queue"]
  FIX --> REDISPATCH["gh workflow run CI.yaml"]
  REDISPATCH --> NIGHT
```

### What is standard, and what is ours

| Need                               | Taken from                                                                                                                                                                                                                                     |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The base commit of a diff          | `git rev-list` over the push intersected with the successful push runs of the workflow from `gh run list`: the first line is the nearest ancestor a green run tested. Both are the tools' own commands, with no action and no allowlist entry. |
| Which tests a diff can affect      | Vitest `--changed <base>`: the import graph from each changed file to the test files, across every project of the root run.                                                                                                                    |
| Files that make every test suspect | Vitest `forceRerunTriggers`: a changed file matching one selects every file. Its default already names every `package.json` and every Vite or Vitest config; the repository adds the three root files below.                                   |
| An empty selection passing         | Vitest `--passWithNoTests`.                                                                                                                                                                                                                    |
| Coverage of a diff                 | Vitest `coverage.changed`, which inherits `--changed`: the report covers the files changed since the base.                                                                                                                                     |
| A nightly and an on-demand run     | The workflow's own `schedule` and `workflow_dispatch` triggers, and `gh workflow run`.                                                                                                                                                         |

The repository writes: the `Test Base` job, one pipeline of `git` and `gh` that finds the base, the `--changed` flag and the conditions that drop it, one `jq` input and one concurrency key, and the resume row.

### Dependents: the graph reaches a sibling only through its source export

The probe of task 1 ran the selection over real diffs on this repository, and the result changes what the design can claim.

- **A file-granular selection works inside a package.** One leaf file of the app selects about ten of its tests, and five files of one app commit select under three percent of the app's tests.
- **The graph stops at a package's built output.** Vite keeps a set of resolve conditions per environment, and the shared Vitest configuration's `resolve.conditions` reaches only the client one. A test in the node environment, which is nearly every test of the app and most of the packages, resolved a sibling through its `dist`, which git does not track. A change to the shared package's barrel selected none of the app's tests, and a change to the database package's barrel selected none of its server tests. The app holds more than half of the recorded test time, and the world package about a sixth.
- **Naming the source condition in the server environment's conditions closes it.** With `ssr.resolve.conditions` set, the same probe reaches the app's node tests, the world package and every consumer.
- **The app's client environment stays on built output.** Its Nuxt tests, under a tenth of its files, compile a sibling's components when the condition is set there, and the game packages' compile then fails on some runs with the compiler finding no file for a `<style src>`: the same suites pass every run with the condition off the client environment and fail on most with it on. So a package change does not select the app's Nuxt tests; a change to the app's own files does, and the nightly run covers the rest.

The selection is then package-granular for the foundations, because every package exports one barrel and every test imports the barrel. A leaf file of the shared package selects about four fifths of all test files, and a leaf file of the database package or the engine selects the whole app, because the app's setup files import the shared, mock database and engine barrels. That is correct: those tests do load the changed code. Replaying the last sixty commits of the queue branch through the selection puts the median at under a tenth of the test files and the mean at about a sixth; a sixth of the commits reach the whole app, and a few that change a manifest or the lockfile run every file.

The alternative that was weighed, pnpm's `--filter "...[base]"` beside `--changed`, selects every test of the projects that depend on a changed package. It gives the same coarse answer for the foundations and a coarser one for the rest, so it is not needed.

### The base is the last tested commit

The run diffs against the **nearest ancestor of the pushed commit that a successful run of this workflow tested**, never the push's parent. On `ai/queue` a waiting run is replaced by a newer one, and on a working branch a newer push cancels the older run, so a parent-based diff would forget the changes of every run that never finished. With a tested ancestor as the base, a cancelled or red run changes nothing about the next selection: its commits are still ahead of the base, and the next run tests them. A red run also keeps its files in every later selection until a run goes green, which keeps a known break in front of the next push with no separate memory of it.

A commit `main` receives is the one `ai/queue` ran green, so that run is its base, the diff is empty and nothing is selected. The version commit a release pushes changes manifests, which match `forceRerunTriggers` and run the suite once.

The lookup lists only runs of the push event, so a nightly run, which is not one, never becomes a base. A green nightly does not shorten the next push's diff, which costs a longer selection and never a missed one.

The lookup has no fallback to the parent commit, the unsound base above: with no match the base is empty, and an empty base leaves the shards without `--changed`. The job never fails for it, since a failed job would skip the shards. A push with no tested ancestor, a history the run list no longer reaches and a rewritten branch all run every file.

### What the selection cannot see

`--changed` follows imports. A test that reads a file at run time without importing it, such as the specs and the agent tree that `scripts` tests scan, or the workflows `ciCaches.test.ts` reads, is selected only when its own file or something it imports changed. The levers Vitest offers are `forceRerunTriggers`, which can only select every file, and `watchTriggerPatterns`, which applies in watch mode only.

- **The lockfile, the workspace file and the node version** join `forceRerunTriggers`, since a change to any of them can move any test and none is imported. A dependency commit runs the whole suite, as it does today. A workflow edit does not: no test imports a workflow, so one that reads a workflow is the file-read case above and the nightly run finds it, where listing the workflows would run every file on each edit of `CI.yaml`.
- **The specs and the agent tree** do not join it. A docs commit is frequent and would run the whole suite for a markdown edit, so it selects nothing, as it does on Vite, and the tests that read those files run in the nightly. A session already runs the tests of what it touched before it pushes, which covers the commit that edited both a spec and what the spec describes.

This is the gap the earlier rejection of `--changed` named. Manifests and configs, its first two cases, are `forceRerunTriggers`' built-in answer. The third, a file read from disk, is the nightly's.

The tests that read the repository from disk are concentrated in `scripts`, which holds roughly a quarter of the test files and about a seventh of the recorded test time, against the app's more than half. Running that one project whole on every push would close most of the gap for about that seventh, and is the lever to reach for if the nightly keeps naming its tests. It is not pulled. Task 1.4 weighed it on the recorded timings and on the red runs of the queue branch: `scripts` is about a seventh of the recorded test time, and running it whole would take a push from about a fifth of the suite's time on average to about a third. Of the failing test files across forty recent red runs, under one in a hundred was one the selection would have skipped, in a few `scripts` files that scan the source tree or read built output, and each of them is the nightly run's to name. The decision reopens if the nightly keeps naming `scripts` tests that a push broke.

### The shards, the report and the timings

The shard matrix and every required check keep their names: `Coverage (1)` to `Coverage (8)` and `Merge Coverage` still report, so the ruleset needs no apply. A shard whose share is empty passes through `--passWithNoTests`. Each shard still pays its setup, and `--changed` adds a crawl of every test file's imports before the shard's files are chosen, about half a minute with the transforms cached and a few minutes cold on the probe machine, so a small selection saves the tests and not the eight setups and crawls; lowering the shard count is one list edit and one ruleset apply, and waits for a measurement of selections in practice.

The merge job emits the report the shards' blobs carry. On a push that report covers the files the diff changed, the figure a reviewer asks of a change, and on the nightly it covers the repository. It uploads the `coverage` artifact either way.

Two steps assume a whole run and change:

- **The timings record** is merged from the shards' durations, which on a push hold the selected files only. The merge step lists the restored record first, so the files a push did not run keep their last duration and the sequencer's split stays balanced.
- **The wake check's gap gate** needs the records of every suite, since a procedure no selected suite calls is not a gap. It runs only when the base is empty: on the nightly, on a dispatch, and on a push with no tested ancestor, which runs every file so the records it reads are whole. The web project's own run-level check, which already fails only a full run, is held to that by the same test.

### The nightly run

`CI.yaml` gains a `schedule` and a `workflow_dispatch`, with no second workflow. Its jobs are the same, `Test Base` outputs no base, and the shards run without `--changed`. A schedule runs on the default branch, `ai/queue`, and fires before the release workflow, so a red is known before the release gate runs. Deploy already deploys only a `push` run, so a nightly run never deploys. The concurrency key gains the event name, so a nightly run neither waits behind nor replaces a push's run on the same branch.

When it is red, the repair goes through the one place a session already looks first. `pnpm ai:resume` gains a row for the newest scheduled or dispatched run on `ai/queue`: when it is red the row lists its failed jobs and the failing test files from the log, and when it is green or running the row is `ok`. The session fixes the break on `ai/queue` like any red there, dispatches the run with `gh workflow run CI.yaml --ref ai/queue`, and the row clears when the newest such run is green. A red a second run reproduces is real; one it does not is a flake, which the session records as the review's flaky-test finding is. The row is a reminder that stays until it clears and never a gate on a push, so nothing can hold forever.

## What stays as it is

- **The release gate.** `pnpm release:gate` runs the packages' tests on `main` before a version is cut: the one run that tests exactly what npm receives. It tests the packages only, so the app's tests are the nightly's.
- **The deploys.** A deploy waits on its branch's CI run being green, as now, and no longer waits for tests of code the push did not change.
- **The review, the required checks and the shard matrix.**

## Decisions

- **Vitest's `--changed` over a planner of our own.** An earlier draft computed the affected projects from the workspace graph and a declaration in every project's configuration. Rejected: that is a selector the repository would write and keep, where the test runner already ships one, and the import graph already crosses packages.
- **pnpm's `--filter "...[ref]"` and per-package test scripts.** It is the package manager's own changed-package selection and a standard answer for monorepos. Rejected for now: the suite is one root run over projects, with one set of shards, blobs, timings and a merged report, and a per-package fan-out gives each of those up. It is the fallback if the nightly reports misses that package granularity would have caught.
- **Nx or Turborepo `affected`.** A second task runner beside Vite+, adopted for one command. Rejected: the base is one pipeline of `git` and `gh` here, so nothing of Nx is needed.
- **Skip docs-only commits with a path filter.** Vite does, and its tests do not read its docs. Here tests read the specs, so a filter would pass a commit that breaks one for the same reason `--changed` does not see it; the difference is that the nightly names the break. Rejected: a filter that adds a rule without adding coverage.
- **The parent or the push's `before` as the base.** Cheaper and wrong after any cancelled, replaced or red run. Rejected.
- **The last green nightly as the base.** The selection grows with every commit since it, until by evening it approaches the whole suite. Rejected: the saving would decay through the day.
- **A second workflow for the full run.** A copy of the job or a reusable workflow with its own wiring, for a run that is the same jobs without one flag. Rejected: the flag and the `if:` conditions are the whole difference.
- **Caching each project's test result by what its tests read, in Vite+'s task cache.** It needs no base commit and no selector, which makes it the most attractive alternative, and `vp` already caches lint, typecheck and the builds. Rejected for tests as they stand. Its `--filter` selects by name, directory and dependents and has no git-diff form, so it would be the cache doing the selecting, and a cache replays a whole command: three projects hold nearly nine in ten of the test files, the app and the world package import most of the workspace through source and `scripts` reads the whole repository, so their traced inputs plausibly change on most pushes and no replay results, which is what the earlier rejection of caching the shards recorded. This is inferred from the project sizes and not measured per project. `--changed` selects by file inside those projects, where a task selects by project. A replay also records a pass for a test whose result depends on the clock, the environment or a process it spawned. It reopens if the biggest projects are split into tasks whose inputs are narrower than the workspace.
- **`nrwl/nx-set-shas` for the base.** The action Nx prescribes for exactly this, API-only and installing no Nx. Rejected: what it does is intersect the push's ancestors with a workflow's successful runs, which is one pipeline of `git rev-list` and `gh run list`, and the action would cost an allowlist entry, an infrastructure apply before the workflow could land, and a pinned version to keep. An earlier draft of this page rejected the shell form as home-made; measured on this repository the pipeline is one line and takes seconds, so the repository's own commands are the smaller dependency. It reopens if the lookup grows past that line.
- **Vite+'s `vp test` as the runner.** It is [deferred](../../deferred/architecture/vite-plus-test-runner/design.md) behind its own blockers, none of which this change moves.
- **An issue per red nightly run.** A second state to close, and a job to close it, where the next session already reads the run list when it resumes. Rejected.
- **Re-run the known-red files on every push.** It makes the deploy wait on a fix, a gate that can hold forever. The tested-ancestor base already keeps a red run's files in the next selection.

## Risks and what holds them

| Risk                                                        | What holds it                                                                                                                                                                                                                                                                                     |
| :---------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A test reads a file it does not import and a push breaks it | The nightly finds it within a day and the resume row hands it to a session; a session also runs the tests of what it touched.                                                                                                                                                                     |
| A break the selection missed reaches the dev deploy         | A transient red is accepted on `ai/queue`; the next push's selection still starts from the last tested commit.                                                                                                                                                                                    |
| The run history the lookup reads is incomplete              | No successful ancestor fails the job and the shards run every file, so the only cost is a full run.                                                                                                                                                                                               |
| A nightly red is a flake                                    | A re-dispatch settles it; a second red is real. Nothing waits on the nightly.                                                                                                                                                                                                                     |
| A release ships a package the nightly found broken          | `release:gate` tests the packages on `main` before every version, independent of the nightly.                                                                                                                                                                                                     |
| `--changed` meets a project in a way the probe did not      | Task 1.1 compares the selection with the full run's on real diffs before the workflow changes.                                                                                                                                                                                                    |
| A module that fails to transform widens the selection       | Vitest counts a module it cannot transform as changed, so its importers run and report the error. One in a setup file selects every test of its project, so a broken file in a shared checkout can once select the whole app; it fails toward running more, and a clean checkout does not hit it. |
| A cold run transforms sibling source and a test times out   | A first cold run timed out a few tests of the database package and a rerun passed them; the first week's runs measure it.                                                                                                                                                                         |

## Not built

- Lowering the shard count to match a selection, once selections have been measured.
- Selecting by the lockfile's changed importers instead of running the suite on it.
- Tracing what a test reads, to close the file-read gap. The decision above says when.

## Key files

| File                                                            | Role                                                                                                                                                                  |
| :-------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/CI.yaml`                                     | Gains the `Test Base` job, the `schedule` and `workflow_dispatch` triggers, `--changed` on a push, the conditions and a timings merge that keeps the restored record. |
| `.github/workflows/Release.yaml`                                | Its schedule stays after the nightly run; its gate is unchanged.                                                                                                      |
| `.github/workflows/Deploy.yaml`                                 | Already deploys only a push run, so a nightly run never reaches it.                                                                                                   |
| `apps/infra/src/github/actionsPermissions.ts`                   | Unchanged: the base lookup is a step of `git` and `gh`, so no action is added to the allowed list.                                                                    |
| `vitest.config.ts`                                              | The root run `--changed` selects over, and where `forceRerunTriggers` is set once for every project.                                                                  |
| `packages/configuration/src/services/getVitestConfiguration.ts` | The shared options, where the server environment's source condition, the extra triggers and the coverage scope are stated.                                            |
| `apps/web/vitest.config.ts`                                     | Names the source condition in the app's server environment alone; its client environment stays on built output.                                                       |
| `packages/configuration/src/services/DurationSequencer.ts`      | Splits the selected files over the shards by recorded duration.                                                                                                       |
| `packages/configuration/src/services/TestTimingsReporter.ts`    | Writes a shard's durations; the merge keeps the record's other files.                                                                                                 |
| `apps/web/server/trpc/liveTopicWakeCheckGlobal.ts`              | The web project's run-level wake check, which must read a `--changed` run as partial.                                                                                 |
| `scripts/src/resume/index.ts`                                   | The resume report, which gains the nightly row.                                                                                                                       |
| `scripts/src/services/ci/readBranchRuns.ts`                     | Lists the branch's runs; the row reads the newest scheduled or dispatched one.                                                                                        |
| `package.json`                                                  | `release:gate` and the root `coverage` script the shards run.                                                                                                         |

## Sources

- [nx-set-shas](https://github.com/nrwl/nx-set-shas): the Nx-documented action for the base of an affected run, whose lookup (the push's ancestors against a workflow's last successful runs) the base pipeline reproduces with `git` and `gh`.
- Vitest's `--changed`, `forceRerunTriggers`, `coverage.changed` and `passWithNoTests` options, read in the installed version's typings and its changed-file filter: the selection, its widening, the coverage scope and the empty pass.
- [Vize's CI](https://github.com/ubugeeei/vize/tree/main/.github/workflows): `check.yml` runs on pull requests, the merge queue, `main`, a daily schedule and dispatch, and plans the affected packages before its jobs; the shape taken is affected runs on a change and the whole suite on a schedule and on dispatch. Its planner script was not read.
- [Vite's CI](https://github.com/vitejs/vite/blob/main/.github/workflows/ci.yml): a `changed` job skips the test job when only docs or markdown changed; the effect taken is that a docs-only change runs no test, reached here through an empty selection.
