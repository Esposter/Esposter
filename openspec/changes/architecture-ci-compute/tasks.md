# Tasks

In order: the three that need no probe and save the most for the least come first. The selection's two probes come before its workflow, and the ruleset changes before the matrix does.

## 1. Stop repeating work

- [ ] 1.1 Give `.github/workflows/Bench.yaml` a daily schedule and manual dispatch in place of its push. Verify: a test in `scripts/src/workspace/ci` that no workflow running a benchmark has a push trigger, written first and seen failing, for the scenario 'A push runs no benchmark'.
- [ ] 1.2 Drop `main` from the push branches of `.github/workflows/CodeQL.yaml`. Verify: the next push to `main` starts no scan, which holds 'A commit main receives is not scanned again'; the trigger list is the whole behaviour, so no test of ours.
- [ ] 1.3 Add the first job that asks for an earlier successful run of this commit, and condition every other job of `.github/workflows/CI.yaml` on its answer. Verify: a test that every job but that one reads its output, written first, for 'A commit main receives after a green run runs no check' and 'A commit with no green run is checked'; then one push to `main` of a green commit shows every job skipped and Deploy still following.
- [ ] 1.4 Give the non-major group to the first rule of `renovate.json`, and a group of its own to each rule that holds a package for a person. Verify: a Renovate dry run lists one branch for two ungrouped minor updates, which holds 'Two minor updates share one branch', and no held package in it.

## 2. Move the base

- [ ] 2.1 Find the base from the nearest ancestor whose `Merge Coverage` succeeded. Verify: the lookup run by hand over the day's history picks a commit whose lint failed and tests passed, which holds 'A red lint run does not widen the next selection'; 'A run that did not finish leaves its changes for the next run' and 'A push with no tested ancestor runs every test' stay true of the same lookup and are read off its output.

## 3. Select once

- [ ] 3.1 Probe, on a branch's own push, that files from `vitest list --filesOnly --json` passed as filters run exactly those files under `--shard`, and that coverage stays scoped to the changed files with `--coverage.changed`. Verify: the counts are recorded in the commit body.
- [ ] 3.2 Probe the length of the argument list for a selection of every file. Verify: a run given every test file by name starts; otherwise a whole selection passes no list.
- [ ] 3.3 Remove the per-shard contexts from `apps/infra/src/github/rulesets/queueStatusChecks.ts` with `readCoverageShards`, and apply the ruleset. Verify: the infrastructure preview shows only those contexts leaving, and a test that the gate runs under `!cancelled()` and fails on a dependency that did not succeed, written first, for 'A failed shard fails the gate' and 'A failed selection fails the gate'.
- [ ] 3.4 Add the selecting job, size the matrix from its count and run each shard on the list, with the module cache restored and saved there alone. Verify: a push of prose alone starts no shard and is green, for 'A push that affects no test starts no shard', and a one-file push starts one, for 'A small selection starts fewer shards'; both read off real runs.

## 4. Record it

- [ ] 4.1 Measure a day of runs the way the proposal did and put both numbers in the commit body, then archive the change and remove the superseded shard-count page. Verify: `pnpm exec openspec validate --all --strict` passes.
