# Tasks

Everything here is an existing Vitest option, an official action, a workflow condition or a resume row; nothing is a selector of our own. The probes come first, because the change stands on three behaviours of Vitest that have been read in its source and not yet run on this repository.

## 1. Probe Vitest on this repository

- [x] 1.1 Run `vitest run --changed <base>` from the root over three real diffs: a change to a sibling package's source that another project's tests import, a markdown-only change, and a lockfile-only change. Verify: the selected file counts are recorded in the commit body, the first includes a consumer's test in another project, the second selects none, and the third selects every file once `forceRerunTriggers` names the lockfile, which the one test of ours holds (scenario 'A lockfile change runs every test'). 'A change reaches the tests that import it across packages' and 'A docs-only change runs no test' are Vitest's own filter, recorded by the probe and held by no test of ours.

  Result. Run through Vitest's own source filter over the files of real commits, on a checkout that carries peers' uncommitted work. The eleven files of a shared-package and lint-scripts commit select 45 of 4,874 test files, and the shared barrel alone selects 42, in the packages that import it. A markdown-only change selects none in CI; the one file every probe reported is a test already failing in this machine's cache, which Vitest always adds. A lockfile-only change selects none under the default triggers, so the lockfile must join `forceRerunTriggers`, and a manifest change selects all 4,874, as the default says. A shared-package change then selected none of the app's tests and a database-package change none of its server tests, which task 1.5 closed by naming the source condition in the server environment; the shared barrel now reaches the app.

- [x] 1.2 Run one shard with an empty share as CI does, `--shard=8/8 --passWithNoTests --reporter=blob`, then merge the blobs with `--changed` set. Verify: the shard exits 0 and still writes a blob, and the merged report lists the changed files only. 'A shard with nothing selected passes' and 'A push's report covers the changed files' are Vitest's and the workflow's, held by the run of task 3.2 and by no test of ours.

  Result. A shard with no file selected exits 0 and writes its blob, and two shard blobs merged with `coverage.changed` set report the changed source file only. The selection itself costs a crawl of every test file's imports, about 25 seconds with the transforms cached and 157 seconds cold on this machine, which each of the eight shards repeats.

- [x] 1.3 Read how the web project's run-level wake check decides a run is whole, and whether `--changed` counts as filtered. Verify: a `--changed` run that selects nothing leaves the check silent, and a whole run with a watched procedure uncalled still fails it. 'A partial run skips the gap gate' and 'A whole run fails on a procedure no suite calls' are held by the existing `checkIsFullRun` tests, so no test is added.

  Result. `--changed` and `--related` are already subset flags of `checkIsFullRun`, with a test each, so the web project's check reads a `--changed` run as partial and the gap gate must stay with the whole runs, as the design has it. No change is owed to the check.

- [x] 1.4 Decide whether a push runs the `scripts` project whole beside `--changed`. Verify: the recorded timings give the project's share of the test time, and the last month's commits are replayed through the selection of task 1.1 to count the `scripts` tests that read a file they do not import and that a commit broke; the decision and both numbers go in the commit body, and `Not built` in the design is updated if the answer is no.

  Result. Not run whole. Replaying a hundred and twenty recent commits weighted by the recorded durations: a push costs about a fifth of the suite's time on average and under a tenth for most, a fifth of the pushes reach more than half of it, and a tenth run every file. `scripts` is about a seventh of the recorded time, so running it whole would lift the average push to about a third. Of forty recent red runs of the queue branch, thirty-four failed tests; counted against the selection from each run's last green ancestor, seven of about twelve hundred failing file instances were ones the selection would have skipped, in three `scripts` files that scan the source tree, the built bundles and the precheck. All are the nightly run's to name.

- [x] 1.5 Close the app's dependents gap the probe found: put the app's tests on the `source` condition for its sibling packages and rerun the probe of 1.1, or fall back to selecting by pnpm's `--filter "...[base]"` beside `--changed`. Verify: with the first, a change to the shared package's barrel selects test files in the app and in the world package, the selected app tests pass on source, and the cost in files and time is recorded in the commit body; with the fallback, the same change selects the app's project, recorded the same way.

  Result. The cause was wider than the app: Vite keeps resolve conditions per environment, and `resolve.conditions` reaches only the client one, so a node-environment test of any project resolved a sibling through its `dist`. Setting `ssr.resolve.conditions` to the source condition in the shared factory and in the app's configuration closes it. The shared barrel then selects about four fifths of the files, and the database barrel, a leaf of it and the engine barrel each select the whole app, because the app's setup files import them. The database suite and a sample of the app's server and shared suites pass on source; a first cold run timed out four database tests that a rerun passed. Replaying sixty recent commits: median under a tenth of the files, mean about a sixth, a sixth of the commits reach the whole app, a few run every file. The fallback is not needed.

## 2. Configuration

- [x] 2.1 Set `forceRerunTriggers` once in the shared Vitest configuration to Vitest's own default plus the lockfile, the workspace file, and the node version file. Verify: task 1.1's lockfile probe repeated selects every file.

  Result. Set in the root Vitest configuration, the one place a non-project option is read, as Vitest's own default list plus the three root files; the workflows are left out, since no test imports one and a workflow edit would run every file. The probe selects every file for the lockfile, the workspace file, the node version and a manifest, and none for a workflow or a markdown file.

- [x] 2.2 Make the timings merge keep the restored record: the merge step lists it first so a shard's new duration overrides it and every other file keeps its last. Verify: a push run with a base downloads the restored record and merges it ahead of the shards' records. 'A partial run keeps the other files' durations' is one `jq` argument order in the workflow and no test of ours.

  Result. Run 47703923203, a push with a base, downloaded the restored record, merged it and saved it; the whole run 47702163772 skipped the download. That push selected every file, so a record merged from a small selection has not been seen.

## 3. The workflow

- [x] 3.1 Write the base lookup as one step of the `Test Base` job: the push's `git rev-list` filtered by `grep -m1 -Fxf` against `gh run list --workflow CI.yaml --event push --status success`, with the full history, `actions: read` and the token in the step's `env`. Verify: on the queue branch it gives the commit of the newest green push run among the push's ancestors in seconds, and an empty base when no ancestor has one.

  Result. The job takes under twenty seconds and gave the newest green push commit. With an empty run list the same line gives an empty base and exits 0.

- [x] 3.2 Add the `Test Base` job, outputting the lookup's commit. Each shard runs `--changed` with the base and `--passWithNoTests`, and without them when the base is empty. The merge job passes the same base to the report and keeps the restored timings record under the shards' own. Verify: runs of the queue branch show the base held at the last green commit across cancelled and red runs ('A run that did not finish leaves its changes for the next run'), every file run on an empty base ('A push with no tested ancestor runs every test') and the merge red when a selected test fails ('A failed shard fails the gate').

  Result. Runs 47701440807 and 47703923203 both took their base from before several cancelled and red runs. The empty-base path is the dispatched run 47702163772, which ran every file. Run 47701440807 had failed shards and a red merge. A shard with nothing selected has been seen locally and not yet in CI: an empty selection exited 0, and its merge still wrote a report. The clone is blobless rather than treeless: in a treeless one a history-walking test fetched trees one commit at a time and ran over a thousand seconds, against one second blobless.

- [x] 3.3 Add the `schedule` and `workflow_dispatch` triggers to `CI.yaml`, the event name in the concurrency key, an empty base for them, and the wake check's gap gate on an empty base only. Verify: a dispatch of `CI.yaml` on `ai/queue` runs every file once with the whole report ('The nightly run tests every file', 'A run on demand tests the ref it is given'), and a push with a tested ancestor does not run the gap gate.

  Result. The dispatched run 47702163772 ran every file across the shards, with the gap gate run and passed. The push run 47703923203 skipped it. The first scheduled run, 47703340321, started hours after its cron time, failed on a stale bundle-size record that a push had not caught, and was listed by `pnpm ai:resume`.

## 4. The way back

- [x] 4.1 Add the nightly row to `pnpm ai:resume`: red when the newest scheduled or dispatched run on `ai/queue` failed, naming the command that reads its failures, and `ok` when it is green or still running. Verify: tests of the two ways the row can be wrong (scenarios 'A red nightly run is listed on resume' and 'A green nightly run clears the row'). 'A nightly run still running is not a leftover' follows from a run with no conclusion being no failure, and has no test of its own.

## 5. Ship

- [x] 5.1 Rewrite the owning pages as built: the CI job shape in the monorepo tooling design, the lines in `AGENTS.md` and the skills that said every test runs on every push, and the two capability designs. Verify: a grep for the old wording across `openspec`, `.agents` and the READMEs finds only the new rule, and `pnpm exec openspec archive architecture-affected-test-runs --yes` merges the deltas. Measuring a week of real selections, and the shard count with it, is [deferred](../../../deferred/architecture/affected-test-shard-count/design.md).
