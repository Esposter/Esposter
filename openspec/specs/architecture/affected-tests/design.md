# Affected tests

A push runs the tests its changes can reach, using Vitest's own `--changed` against the last commit whose tests passed. Every test still runs once a night and on demand ([full suite](../full-suite/design.md)).

## How it works

```mermaid
flowchart TD
  PUSH["push"] --> BASE["Select Tests: the nearest ancestor<br/>whose Merge Coverage succeeded"]
  BASE -->|none found| WHOLE["every file, the most shards"]
  BASE -->|found| LIST["vitest list --changed base"]
  LIST -->|no file| NONE["no shard starts"]
  LIST -->|some files| SHARDS["as many shards as the files need,<br/>split by recorded duration"]
  WHOLE --> MERGE["Merge Coverage"]
  SHARDS --> MERGE
  NONE --> MERGE
  MERGE -->|green| TESTED["this commit is now a tested ancestor"]
  TESTED --> BASE
```

Every part is a tool's own option or command. The repository writes the `Select Tests` job, the shard count it reads off the list and the conditions beside them, and no selector.

| Need                               | Taken from                                                                                                                                                                                                    |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The base commit of a diff          | the commits of the `coverage` reports GitHub lists, which one is uploaded for only when the tests passed                                                                                                      |
| Which tests a diff can affect      | Vitest `list --changed <base> --filesOnly`: the import graph from each changed file to the test files, across every project of the root run                                                                   |
| Files that make every test suspect | Vitest `forceRerunTriggers`: its default names every `package.json` and every Vite or Vitest config, and the repository adds the lockfile, the workspace file, the node version and every tsdown build config |
| Running a selection on shards      | the listed files as Vitest's filters, which `--shard` splits                                                                                                                                                  |
| Coverage of a diff                 | Vitest `coverage.changed`                                                                                                                                                                                     |

### The base is the last tested commit

The run diffs against the **nearest ancestor of the pushed commit whose tests passed**, never the push's parent. On `ai/queue` a waiting run is replaced by a newer one, and on a working branch a newer push cancels the older run, so a parent-based diff would forget the changes of every run that never finished. With a tested ancestor as the base, a cancelled run or a failed test changes nothing about the next selection: its commits are still ahead of the base. A red lint or typecheck is not a test's verdict, so it does not hold the base back.

The record of a passed run is its coverage report, listed with its commit in one request, so the lookup costs the same however far back the base is. A push that selected nothing uploads none, and the next one diffs past it to the same selection, since nothing it changed reaches a test.

With no match the base is empty and every file runs. The lookup never fails the job, and a history too old to be searched and a rewritten branch run every file the same way. The version commit a release pushes changes manifests, which run every file too.

### A sibling package is reached through its source export

Vite keeps a set of resolve conditions per environment, and `resolve.conditions` reaches only the client one. A test in the node environment, which is nearly every test, would resolve a sibling through its `dist`, which git does not track, so a change to that sibling would select nothing. The shared Vitest configuration and the app's therefore name the source condition in `ssr.resolve.conditions`.

The selection is package-granular for the foundations, because every package exports one barrel and every test imports it. A change in the shared package selects most test files, and one in the database package or the engine selects the app's node tests, since its setup files import them. That is correct: those tests do load the changed code. Replaying recent commits through the selection put the median at under a tenth of the test files.

### What the selection cannot see

`--changed` follows imports. A test that reads a file at run time without importing it, such as the `scripts` tests that scan the specs, the agent tree and the workflows, is selected only when its own file or something it imports changed.

- **The lockfile, the workspace file, the node version and the tsdown build configs** join `forceRerunTriggers`, since a change to any of them can move any test and none is imported. A tsdown config is not a Vite config, so Vitest's default does not name it; a build-config-only push would otherwise select nothing while the app's client tests consume the `dist` it rebuilds. A workflow does not: listing the workflows would run every file on each edit of `CI.yaml`.
- **The specs and the agent tree** do not join it. A docs commit is frequent and would run the whole suite for a markdown edit, so it selects nothing, and the tests reading those files run in the nightly. A session already runs the tests of what it touched before it pushes.

**`scripts` is not run whole on every push.** It holds about a seventh of the recorded test time, and running it whole would take an average push from about a fifth of the suite's time to about a third. Of the failing test files across forty recent red runs, under one in a hundred was one the selection would have skipped. The decision reopens if the nightly keeps naming `scripts` tests that a push broke.

### Selected once, then run as a list

One job lists the affected files and the shards run them, so no shard walks the imports of every test file to find its own. The job starts one shard per few hundred files. A job whose condition is false never expands its matrix, so an empty selection starts no shard and `Merge Coverage` passes on the selection alone; it fails when the selection or any shard it called for did not succeed. It is the one coverage check the branch ruleset requires.

The list reaches Vitest as separate arguments. A selection large enough for the most shards passes no list and runs every file, which also bounds the command line. The merged report covers the files the diff changed, the figure a reviewer asks of a change.

The clone holds the whole history without file contents: the diff needs both trees, and a clone without trees would fetch them one at a time.

## Decisions

- **Vitest's `--changed` over a planner of our own.** Rejected: a selector computing affected projects from the workspace graph and a declaration per project, where the test runner already ships one that crosses packages.
- **pnpm's `--filter "...[ref]"` and per-package test scripts.** Rejected: the suite is one root run, with one set of shards, blobs, timings and a merged report, and a per-package fan-out gives each of those up. It is the fallback if the nightly reports misses that package granularity would have caught.
- **Nx or Turborepo `affected`.** Rejected: a second task runner beside Vite+, adopted for one command.
- **`nrwl/nx-set-shas` for the base.** Rejected: it reads a workflow's successful runs, where the base here is one job's verdict, and the action would cost an allowlist entry, an infrastructure apply and a pinned version to keep.
- **Asking each commit for its `Merge Coverage` check.** Rejected: a request per commit back to the base, and the one query asking for them together exceeds GitHub's resource limits.
- **A whole run's conclusion as the verdict.** Rejected: it ties what a push tests to checks that test nothing, so one red typecheck widens every following push.
- **Each shard selecting for itself.** Rejected: the same walk and the same setup on every shard, for a push that may run nothing.
- **A `paths` filter on the workflow.** Rejected: a workflow skipped that way leaves its required checks pending, and the list of paths would be a second selector.
- **The parent or the push's `before` as the base.** Rejected: wrong after any cancelled, replaced or red run.
- **The last green nightly as the base.** Rejected: the selection grows with every commit since it, so the saving would decay through the day.
- **A path filter skipping docs-only commits.** Rejected: a rule that adds no coverage, since an empty selection already runs nothing.
- **Caching each project's test result in Vite+'s task cache.** Rejected: a cache replays a whole command, and the biggest projects read most of the workspace, so their inputs change on most pushes. It reopens if they are split into tasks with narrower inputs.
- **Vite+'s `vp test` as the runner** is [deferred](../../../deferred/architecture/vite-plus-test-runner/design.md) behind its own blockers.

## Notes

- Vitest counts a module it cannot transform as changed, so its importers run and report the error. One in a setup file selects every test of its project: it fails toward running more.
- A failing test stops the base advancing, so selections widen until the tests pass again.
- A selection costs one walk of every test file's imports even when it picks nothing, as a push of prose alone does. CI keeps the transforms that walk reads ([CI caches](../ci-caches/design.md)); selecting from recorded dependencies instead is [deferred](../../../deferred/architecture/recorded-test-dependencies/design.md).

## Key files

| File                                                            | Role                                                                                                                    |
| :-------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/CI.yaml`                                     | The `Select Tests` job, the sized shards, the browser suites' per-package listing, the gate and the empty-base fallback |
| `vitest.config.ts`                                              | The root run `--changed` selects over, and `forceRerunTriggers`                                                         |
| `packages/configuration/src/services/getVitestConfiguration.ts` | The source condition in both environments of every package                                                              |
| `apps/web/vitest.config.ts`                                     | The source condition in both of the app's environments                                                                  |
| `packages/configuration/src/models/DurationSequencer.ts`        | Splits the selected files over the shards by recorded duration                                                          |

## Sources

- [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): a job's `if` is evaluated before its matrix is applied, and a workflow skipped by a path filter leaves its checks pending.
- Vitest's `--changed`, `forceRerunTriggers`, `coverage.changed` and `passWithNoTests`, read in the installed version: the selection, its widening, the coverage scope and the empty pass.
- [Vite's CI](https://github.com/vitejs/vite/blob/main/.github/workflows/ci.yml): a docs-only change runs no test, reached here through an empty selection.
