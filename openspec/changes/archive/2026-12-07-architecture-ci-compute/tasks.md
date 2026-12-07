# Tasks

The ruleset changes before the matrix does. What only a real run can show is ticked once that run is read.

## 1. Stop repeating work

- [x] 1.1 Move the benchmark job into `.github/workflows/CI.yaml`, running on every event but a push, and delete its workflow. Verify: the next push starts no benchmark, which holds 'A push runs no benchmark'; the job's condition is the whole behaviour, so no test of ours.
- [x] 1.2 Add the first job that, on a push to `main`, waits for the `ai/queue` run of the commit, and condition every other job on its answer. Verify: the next push to `main` of a green commit shows every job skipped and Deploy still following, which holds 'A commit main receives after a green run runs no check' and 'A run still going is waited for'; 'A commit with no green run is checked' is the same condition's other answer. A job missing the condition only spends minutes, so no test of ours.

## 2. Move the base

- [x] 2.1 Find the base from the nearest ancestor whose `Merge Coverage` succeeded. Verify: the lookup run over the queue's history takes a commit whose typecheck failed and tests passed, which holds 'A red lint run does not widen the next selection'; 'A run that did not finish leaves its changes for the next run' and 'A push with no tested ancestor runs every test' are the same lookup's other answers.

## 3. Select once

- [x] 3.1 Probe that files from `vitest list --filesOnly --json` passed as filters run exactly those files under `--shard`, and that coverage stays scoped to the changed files with `--coverage.changed`. Verify: the counts are recorded in the commit body.
- [x] 3.2 Keep the argument list inside what a runner accepts. Verify: the list goes to Vitest as separate arguments rather than through a package script's one string, and a selection needing the most shards passes none.
- [x] 3.3 Remove the per-shard contexts from `apps/infra/src/github/rulesets/queueStatusChecks.ts` with their reader, and apply the ruleset. Verify: the infrastructure preview shows those contexts leaving, and a test that the gate runs under `!cancelled()` and fails on a dependency that did not succeed, written first, for 'A failed shard fails the gate' and 'A failed selection fails the gate'.
- [x] 3.4 Add the selecting job, size the matrix from its count and run each shard on the list, with the module cache restored and saved there alone. Verify: a push of prose alone starts no shard and is green, for 'A push that affects no test starts no shard'; and the selecting job's save holds 'the selecting job alone carries the module cache', both read off real runs. 'A small selection starts fewer shards' is read off the sizing step run on lists of known length, which gives one shard for one file.

## 4. Record it

- [x] 4.1 Put the job minutes of the verifying runs beside the same shapes before the change in the commit body, then archive the change and remove the superseded shard-count page. Verify: `pnpm exec openspec validate --all --strict` passes.
