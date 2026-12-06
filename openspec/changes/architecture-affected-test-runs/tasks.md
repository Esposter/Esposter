# Tasks

Everything here is an existing Vitest option, an official action, a workflow condition or a resume row; nothing is a selector of our own. The probes come first, because the change stands on three behaviours of Vitest that have been read in its source and not yet run on this repository.

## 1. Probe Vitest on this repository

- [ ] 1.1 Run `vitest run --changed <base>` from the root over three real diffs: a change to a sibling package's source that another project's tests import, a markdown-only change, and a lockfile-only change. Verify: the selected file counts are recorded in the commit body, the first includes a consumer's test in another project, the second selects none, and the third selects every file once `forceRerunTriggers` names the lockfile (scenarios 'A change reaches the tests that import it across packages', 'A docs-only change runs no test' and 'A lockfile change runs every test').

  Result. Run through Vitest's own source filter over the files of real commits, on a checkout that carries peers' uncommitted work. The eleven files of a shared-package and lint-scripts commit select 45 of 4,874 test files, and the shared barrel alone selects 42, in the packages that import it. A markdown-only change selects none in CI; the one file every probe reported is a test already failing in this machine's cache, which Vitest always adds. A lockfile-only change selects none under the default triggers, so the lockfile must join `forceRerunTriggers`, and a manifest change selects all 4,874, as the default says. A shared-package change selects none of the app's tests and a database-package change selects none of its server tests, which is the finding of the design's dependents section and task 1.5's reason. Not yet ticked: the dependents row of the scenario waits on 1.5.

- [ ] 1.2 Run one shard with an empty share as CI does, `--shard=8/8 --passWithNoTests --reporter=blob`, then merge the blobs with `--changed` set. Verify: the shard exits 0 and still writes a blob, and the merged report lists the changed files only (scenarios 'A shard with nothing selected passes' and 'A push's report covers the changed files').

  Result. A shard with no file selected exits 0 and writes its blob, and two shard blobs merged with `coverage.changed` set report the changed source file only. The selection itself costs a crawl of every test file's imports, about 25 seconds with the transforms cached and 157 seconds cold on this machine, which each of the eight shards repeats.

- [ ] 1.3 Read how the web project's run-level wake check decides a run is whole, and whether `--changed` counts as filtered. Verify: a `--changed` run that selects nothing leaves the check silent, and a whole run with a watched procedure uncalled still fails it (scenarios 'A partial run skips the gap gate' and 'A whole run fails on a procedure no suite calls'), as tests written first beside the check.

  Result. `--changed` and `--related` are already subset flags of `checkIsFullRun`, with a test each, so the web project's check reads a `--changed` run as partial and the gap gate must stay with the whole runs, as the design has it. No change is owed to the check.

- [ ] 1.4 Decide whether a push runs the `scripts` project whole beside `--changed`. Verify: the recorded timings give the project's share of the test time, and the last month's commits are replayed through the selection of task 1.1 to count the `scripts` tests that read a file they do not import and that a commit broke; the decision and both numbers go in the commit body, and `Not built` in the design is updated if the answer is no.
- [ ] 1.5 Close the app's dependents gap the probe found: put the app's tests on the `source` condition for its sibling packages and rerun the probe of 1.1, or fall back to selecting by pnpm's `--filter "...[base]"` beside `--changed`. Verify: with the first, a change to the shared package's barrel selects test files in the app and in the world package, the selected app tests pass on source, and the cost in files and time is recorded in the commit body; with the fallback, the same change selects the app's project, recorded the same way.

## 2. Configuration

- [ ] 2.1 Set `forceRerunTriggers` once in the shared Vitest configuration to Vitest's own default plus the lockfile, the workspace file, the node version file and the workflows. Verify: task 1.1's lockfile probe repeated selects every file.
- [ ] 2.2 Make the timings merge keep the restored record: the merge step lists it first so a shard's new duration overrides it and every other file keeps its last. Verify: a test named after the scenario 'A partial run keeps the other files' durations' written first over the merge command's output.

## 3. The workflow

- [ ] 3.1 Allow `nrwl/nx-set-shas` in the repository's allowed actions, pinned by SHA, and apply the infrastructure program before the workflow change lands, since GitHub refuses a workflow naming an action its allowlist lacks. Verify: the infrastructure preview lists the one added pattern and nothing else.
- [ ] 3.2 Add the `Test Base` job, with `actions: read` and the full history, running the action with its per-commit lookup, the `push` event and failure instead of the parent fallback. Each shard runs `--changed` with the base and `--passWithNoTests` when the job succeeded, and without `--changed` when it failed. Verify: runs on a scratch branch recorded by run id in the commit body show the base as the last green commit after a cancelled run (scenario 'A run that did not finish leaves its changes for the next run'), every file run on a branch with no green ancestor ('A push with no tested ancestor runs every test'), the gate red when a selected test fails ('A failed shard fails the gate') and a shard with nothing selected green.
- [ ] 3.3 Add the `schedule` (minute 16, before the release workflow) and `workflow_dispatch` triggers to `CI.yaml`, the event name in the concurrency key, `Test Base` and `--changed` skipped for them, and the wake check's gap gate and the timings save on those runs only. Verify: a dispatch of `CI.yaml` on `ai/queue` recorded by run id runs every file once with the whole report (scenarios 'The nightly run tests every file' and 'A run on demand tests the ref it is given'), and a push run does not run the gap gate.

## 4. The way back

- [ ] 4.1 Add the nightly row to `pnpm ai:resume`: the newest scheduled or dispatched run on `ai/queue`, red with its failed jobs and test files from the log, `ok` when green or still running. Verify: tests named after the scenarios 'A red nightly run is listed on resume', 'A green nightly run clears the row' and 'A nightly run still running is not a leftover' written first and seen failing.

## 5. Ship

- [ ] 5.1 Rewrite the owning pages as built: the CI job shape in the monorepo tooling design, where the `vitest --changed` rejection becomes this rule, the timings paragraph of the CI caches design, and the lines in `AGENTS.md`, the `running-checks` skill and the `review-queue` skill that say every check runs on every push. Verify: a grep for `vitest --changed` and for the old every-push wording across `openspec`, `.agents` and the READMEs finds only the new rule, and `pnpm exec openspec archive architecture-affected-test-runs --yes` merges the deltas.
- [ ] 5.2 Measure the first week's pushes: the test step's time and runner-minutes per push against the figures this change started from, and the nightly's misses. Verify: the numbers are recorded in the commit body, and the shard count is lowered in the same commit if a typical selection leaves most shards empty.
