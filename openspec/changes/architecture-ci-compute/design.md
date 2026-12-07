# CI runs only what a commit still needs

Each part is a command or option of Vitest, GitHub Actions or Renovate. The repository adds the conditions between them, and no selector of its own.

## What works today, and what this adds

A push already runs only the tests its changes reach ([affected tests](../../specs/architecture/affected-tests/design.md)), restores one Vitest module cache ([CI caches](../../specs/architecture/ci-caches/design.md)) and runs every test nightly ([full suite](../../specs/architecture/full-suite/design.md)). What it still wastes is the work around the selection: eight machines each selecting, and checks repeated on commits that already passed them.

## How a push run decides

```mermaid
flowchart TD
  PUSH["push"] --> DONE{"has this commit passed<br/>every check already?"}
  DONE -->|yes| STOP["every job skipped: the run is green"]
  DONE -->|no| BASE["base: nearest ancestor<br/>whose tests passed"]
  BASE -->|none| WHOLE["every file, eight shards"]
  BASE -->|found| LIST["one job: vitest list --changed base"]
  LIST -->|no file| NONE["no shard starts: the gate passes"]
  LIST -->|some files| SIZE["as many shards as the files need"]
  SIZE --> RUN["each shard runs its share of the list"]
  WHOLE --> MERGE["Merge Coverage"]
  RUN --> MERGE
  NONE --> MERGE
```

## Decisions

### Select once, then run the list

One job runs `vitest list --changed <base> --filesOnly --json`, which reports the test files Vitest would select. It was probed on this repository and returned exactly the one file a one-file change reaches. Its output sizes the shard matrix, from the file count and capped at today's count, and each shard passes its files to `vitest run` as filters. No shard walks the import graph, so the module cache is restored and saved by the selecting job alone. With no base, no list is made and eight shards run every file as now.

A job whose `if` is false never expands its matrix, so an empty selection starts nothing. `Merge Coverage` passes when there was nothing to run and fails when the selecting job or any shard did not succeed.

Rejected: **each shard selecting for itself**, which is the present shape and spends the walk and the setup eight times over. Rejected: **a `paths` filter on the workflow**, since a workflow skipped that way leaves its required checks pending, and the list of paths would be a second selector. Selecting from recorded dependencies is [deferred](../../deferred/architecture/recorded-test-dependencies/design.md); fewer shards at a fixed count is [superseded](../../deferred/architecture/affected-test-shard-count/design.md) by sizing them to the selection, and that page is removed when this ships.

### The one coverage check that is required is the gate

The ruleset requires a context for each shard beside `Merge Coverage`. A shard that is never started would leave its context unreported and hold every Renovate pull request, so the per-shard contexts leave the ruleset before the matrix becomes dynamic. This overturns the ruleset's second line of defence, which guarded against the gate being edited into a skip. A workspace test holds that instead: the gate runs under `!cancelled()` and fails on any dependency that did not succeed.

### The base is the last commit whose tests passed

The base is found from successful runs today, so any red job, a lint warning included, stops it advancing and every following push selects more, up to the whole suite. The tests' verdict is `Merge Coverage`'s own, so the base is the nearest ancestor whose `Merge Coverage` succeeded. Rejected: **the whole run's conclusion**, which ties the cost of testing to checks that test nothing.

### A commit is checked once

`main` receives only commits `ai/queue` ran, and CI runs there again. A first job asks whether this commit already has a successful run of the workflow; when it does, every other job is skipped and the run is green, so [Deploy](../../specs/architecture/monorepo-tooling/design.md), which builds from the commit itself, still follows it. A commit with no green run is checked in full. `main` requires no status check, so a skipped job blocks nothing there.

Rejected: **no CI on `main`**, which the deploy follows, and which a commit whose queue run was replaced still needs.

### Benchmarks and CodeQL move off the push

Benchmarks exist to show that each one still runs, so a break found within a day is soon enough: the workflow takes a daily schedule and manual dispatch. CodeQL keeps its push on the default branch and its weekly schedule, and loses `main`, whose commits it has already scanned.

Rejected: **running a benchmark only when its file changes**, which misses the change to the code it measures.

### Updates that merge themselves share a branch

Each Renovate branch runs the whole suite, since it changes the lockfile, and runs again after each rebase. The first rule of `renovate.json`, which already says that a minor or patch update merges on green, also gives them one group. The rules after it that name their own group keep it, because a later rule's `groupName` replaces an earlier one. A rule that holds a package for a person must name a group of its own, or it would hold the shared branch.

The trade is that one failing update holds the others in the branch until it is fixed or given its own rule. Rejected: **a daily schedule window**, which delays the newest version that [dependency updates](../../../.agents/skills/dependency-updates/SKILL.md) is set to take, and **rebasing only on conflict**, which that skill already settles against.

## Failure semantics

- The selecting job failing fails the gate, so a selection is never silently empty.
- A list that cannot be read starts no shard and fails the gate, never passes it.
- The check for an earlier green run failing to answer means the commit is checked.

## Not built

- **Caching the app build.** It runs on every push, and [Vite+](../../specs/architecture/vite-plus/design.md) records why it stays uncached.
- **Smaller runners for the short jobs.** They save no waiting here, and each would need measuring.

## Key files

| File                                                   | Role after the change                                                                             |
| :----------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| `.github/workflows/CI.yaml`                            | the already-checked job, the base from the gate, the selecting job, the sized matrix and the gate |
| `.github/workflows/Bench.yaml`                         | scheduled and dispatched, not run on a push                                                       |
| `.github/workflows/CodeQL.yaml`                        | pushes to the default branch only                                                                 |
| `apps/infra/src/github/rulesets/queueStatusChecks.ts`  | requires `Merge Coverage` and no shard                                                            |
| `apps/infra/src/github/services/readCoverageShards.ts` | removed with the per-shard contexts                                                               |
| `renovate.json`                                        | the non-major group on its first rule                                                             |

## Sources

- [Vitest command line](https://vitest.dev/guide/cli): `list`, `--filesOnly`, and filters naming the files a run takes.
- [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): a job's `if` is evaluated before its matrix is applied, and a workflow skipped by a path filter leaves its checks pending.
- [Renovate package rules](https://docs.renovatebot.com/configuration-options/#packagerules): rules are evaluated in order and a later one overrides the same option.
