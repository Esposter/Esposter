# Affected tests

A push runs the tests its changes can reach, using Vitest's own `--changed` against the last commit a CI run passed. Every test still runs once a night and on demand ([full suite](../full-suite/design.md)).

## How it works

```mermaid
flowchart TD
  PUSH["push to any branch"] --> BASE["Test Base job: git rev-list ∩ gh run list,<br/>nearest ancestor with a successful push run"]
  BASE -->|none found| WHOLE["every file"]
  BASE -->|found| SEL{"a changed file matches<br/>forceRerunTriggers?"}
  SEL -->|yes| WHOLE
  SEL -->|no| GRAPH["files whose import graph<br/>reaches a changed file"]
  GRAPH --> SHARDS["shards split by recorded duration"]
  WHOLE --> SHARDS
  SHARDS --> MERGE["Merge Coverage"]
  MERGE -->|run green| TESTED["this commit is now a tested ancestor"]
  TESTED --> BASE
```

Every part is a tool's own option or command. The repository writes the `Test Base` job, the flags that read its output and the conditions beside them, and no selector.

| Need                               | Taken from                                                                                                                                                                                                    |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The base commit of a diff          | `git rev-list` over the push intersected with the successful push runs `gh run list` gives                                                                                                                    |
| Which tests a diff can affect      | Vitest `--changed <base>`: the import graph from each changed file to the test files, across every project of the root run                                                                                    |
| Files that make every test suspect | Vitest `forceRerunTriggers`: its default names every `package.json` and every Vite or Vitest config, and the repository adds the lockfile, the workspace file, the node version and every tsdown build config |
| An empty selection passing         | Vitest `--passWithNoTests`                                                                                                                                                                                    |
| Coverage of a diff                 | Vitest `coverage.changed`, which inherits `--changed`                                                                                                                                                         |

### The base is the last tested commit

The run diffs against the **nearest ancestor of the pushed commit that a successful push run of CI tested**, never the push's parent. On `ai/queue` a waiting run is replaced by a newer one, and on a working branch a newer push cancels the older run, so a parent-based diff would forget the changes of every run that never finished. With a tested ancestor as the base, a cancelled or red run changes nothing about the next selection: its commits are still ahead of the base, so a known break stays in front of the next push with no separate memory of it.

A commit `main` receives is the one `ai/queue` ran, so once that run is green the commit is its own base, nothing is selected and the report is empty. The version commit a release pushes changes manifests, which run every file.

With no match the base is empty and the shards run without `--changed`. The job never fails for it, since a failed job would skip the shards. A history the run list no longer reaches and a rewritten branch run every file the same way.

### A sibling package is reached through its source export

Vite keeps a set of resolve conditions per environment, and `resolve.conditions` reaches only the client one. A test in the node environment, which is nearly every test, would resolve a sibling through its `dist`, which git does not track, so a change to that sibling would select nothing. The shared Vitest configuration and the app's therefore name the source condition in `ssr.resolve.conditions`.

The selection is package-granular for the foundations, because every package exports one barrel and every test imports it. A change in the shared package selects most test files, and one in the database package or the engine selects the app's node tests, since its setup files import them. That is correct: those tests do load the changed code. Replaying recent commits through the selection put the median at under a tenth of the test files.

### What the selection cannot see

`--changed` follows imports. A test that reads a file at run time without importing it, such as the `scripts` tests that scan the specs, the agent tree and the workflows, is selected only when its own file or something it imports changed.

- **The lockfile, the workspace file, the node version and the tsdown build configs** join `forceRerunTriggers`, since a change to any of them can move any test and none is imported. A tsdown config is not a Vite config, so Vitest's default does not name it; a build-config-only push would otherwise select nothing while the app's client tests consume the `dist` it rebuilds. A workflow does not: listing the workflows would run every file on each edit of `CI.yaml`.
- **The specs and the agent tree** do not join it. A docs commit is frequent and would run the whole suite for a markdown edit, so it selects nothing, and the tests reading those files run in the nightly. A session already runs the tests of what it touched before it pushes.

**`scripts` is not run whole on every push.** It holds about a seventh of the recorded test time, and running it whole would take an average push from about a fifth of the suite's time to about a third. Of the failing test files across forty recent red runs, under one in a hundred was one the selection would have skipped. The decision reopens if the nightly keeps naming `scripts` tests that a push broke.

### Shards and the report

The shard matrix and every required check keep their names, so the ruleset needs no apply. A shard whose share is empty passes and still writes its blob, so the merge job reads every shard. Each shard still pays its setup, and `--changed` adds a crawl of every test file's imports before its files are chosen, so a small selection saves the tests and not the setups and crawls. The merged report covers the files the diff changed, the figure a reviewer asks of a change.

The clone holds the whole history without file contents: the diff needs both trees, and a clone without trees would fetch them one at a time.

## Decisions

- **Vitest's `--changed` over a planner of our own.** Rejected: a selector computing affected projects from the workspace graph and a declaration per project, where the test runner already ships one that crosses packages.
- **pnpm's `--filter "...[ref]"` and per-package test scripts.** Rejected: the suite is one root run, with one set of shards, blobs, timings and a merged report, and a per-package fan-out gives each of those up. It is the fallback if the nightly reports misses that package granularity would have caught.
- **Nx or Turborepo `affected`.** Rejected: a second task runner beside Vite+, adopted for one command.
- **`nrwl/nx-set-shas` for the base.** Rejected: it intersects the push's ancestors with a workflow's successful runs, which is one line of `git` and `gh`, and the action would cost an allowlist entry, an infrastructure apply and a pinned version to keep. It reopens if the lookup grows past that line.
- **The parent or the push's `before` as the base.** Rejected: wrong after any cancelled, replaced or red run.
- **The last green nightly as the base.** Rejected: the selection grows with every commit since it, so the saving would decay through the day.
- **A path filter skipping docs-only commits.** Rejected: a rule that adds no coverage, since an empty selection already runs nothing.
- **Caching each project's test result in Vite+'s task cache.** Rejected: a cache replays a whole command, and the biggest projects read most of the workspace, so their inputs change on most pushes. It reopens if they are split into tasks with narrower inputs.
- **Vite+'s `vp test` as the runner** is [deferred](../../../deferred/architecture/vite-plus-test-runner/design.md) behind its own blockers.

## Notes

- Vitest counts a module it cannot transform as changed, so its importers run and report the error. One in a setup file selects every test of its project: it fails toward running more.
- A red queue stops the base advancing, so selections widen until a run goes green again.

## Not built

- **The app's Nuxt tests following a sibling's source.** Their environment reads built output while [a vize bug](https://github.com/ubugeeei-prod/vize/issues/14547) fails a package `<style src>` compiled from source. So a package change does not select them, a change to the app's own files does, and the nightly run covers the rest. Naming the source condition there, once the fix is released, closes it.

## Key files

| File                                                            | Role                                                                                      |
| :-------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| `.github/workflows/CI.yaml`                                     | The `Test Base` job, `--changed` on the shards and the merge, and the empty-base fallback |
| `vitest.config.ts`                                              | The root run `--changed` selects over, and `forceRerunTriggers`                           |
| `packages/configuration/src/services/getVitestConfiguration.ts` | The source condition in both environments of every package                                |
| `apps/web/vitest.config.ts`                                     | The source condition in the app's server environment, and the marker for the other        |
| `packages/configuration/src/services/DurationSequencer.ts`      | Splits the selected files over the shards by recorded duration                            |

## Sources

- [nx-set-shas](https://github.com/nrwl/nx-set-shas): the lookup of a base from a workflow's last successful runs, which the `git` and `gh` line reproduces.
- Vitest's `--changed`, `forceRerunTriggers`, `coverage.changed` and `passWithNoTests`, read in the installed version: the selection, its widening, the coverage scope and the empty pass.
- [Vite's CI](https://github.com/vitejs/vite/blob/main/.github/workflows/ci.yml): a docs-only change runs no test, reached here through an empty selection.
