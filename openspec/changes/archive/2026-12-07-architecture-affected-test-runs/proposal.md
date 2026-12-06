# Affected test runs

## Why

Every push to every branch runs the whole test suite: thousands of test files, split over eight shards, with coverage. A push to `ai/queue` never cancels the run in progress, so every landed chunk of work queues a full run, and a push rarely touches more than a few projects. Most of what a run spends is the re-proof of code the push did not change, and more than half of the runs end cancelled or red before a verdict anyone acts on. The same suite then runs again on `main` for commits `ai/queue` already tested, and once more, for the packages, in the release gate.

The tools the repository learns from do not run the whole suite per change. Vite skips its test job when only docs changed. Vize plans each pull request from the diff, runs the affected packages' tests, and keeps the whole suite for its merge queue, a daily schedule and a manual dispatch. Nx documents the one piece a CI needs for this, the base commit: the last one a successful run tested.

## What changes

- **Vitest selects the tests.** A push runs `vitest --changed <base>`: the test files whose import graph reaches a changed file, across every project, and every file when a changed path matches `forceRerunTriggers`. No selector is written here.
- **The base is the last tested commit.** One pipeline of `git rev-list` and `gh run list` finds the nearest ancestor of the push that a successful CI run tested, so a run that was cancelled, replaced or red leaves its changes in the next selection. A push with no such ancestor runs every file.
- **The coverage report stays.** The merge job still emits it: for the files a push changed on a push, and for the whole repository on the nightly run.
- **The whole suite moves to a nightly run**, in the same workflow, and to a manual dispatch. It runs the checks that need every suite, the wake check's gap gate among them, and is the only run that sees a test reading a file it does not import.
- **A red nightly run is handed to the next session.** `pnpm ai:resume` lists it with the command that reads its failures, and a session fixes it on `ai/queue` and dispatches the run again.

## Not in this change

- **Lint, typecheck, format and the builds.** They stay on every push; their task cache already replays what is unchanged.
- **The release gate.** `pnpm release:gate` keeps running the packages' tests on `main`, the last check before anything ships to npm.
- **The shard count and the required checks.** Both keep their names and number; lowering the count waits for a measurement of real selections.
- **A planner, or a per-package fan-out.** The design records why each was rejected and what reopens it.

## Capabilities

### New capabilities

- `architecture/affected-tests`: the base, the selection, its widening, the gate over the shards and the report of a push.
- `architecture/full-suite`: the nightly and on-demand whole-suite run, the checks only it runs, and what a red one hands to a session.
