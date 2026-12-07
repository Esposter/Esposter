# architecture/ci-caches Specification

## Purpose

Which CI runs save a cache and which only read one: only the default branch, ai/queue, saves, every other branch restores the newest cache it can see, and neither the pnpm store nor the hosted game data is cached. The `vp` task cache is shared through a remote cache that only a push to the default branch uploads to.

## Requirements

### Requirement: A cache is saved only from the default branch

Every Actions cache save SHALL run only on a workflow run of the default branch, ai/queue. A run on any other branch SHALL restore the newest cache it can see and its cache save steps SHALL not run.

#### Scenario: a run on ai/queue saves its caches

- **GIVEN** a run whose branch is `ai/queue` and whose cache key is missing
- **WHEN** the run's cache save step is reached
- **THEN** the cache is saved under that key

#### Scenario: a run on another branch restores without saving

- **GIVEN** a run whose branch is a Renovate or pull request branch
- **WHEN** the run reaches a cache save step
- **THEN** the step does not run
- **AND** the run's restore reads the newest cache from its own branch or the default branch

### Requirement: The pnpm store is not cached

No workflow or action SHALL restore or save the pnpm store, by the setup action's own cache or by a step of its own. Every job SHALL install what it selects from the registry.

#### Scenario: a job installs without a restored store

- **GIVEN** a job that runs pnpm
- **WHEN** its install step runs
- **THEN** it fetches the selected projects' packages from the registry
- **AND** no store is restored before it or saved after it

#### Scenario: the setup step does not cache for itself

- **GIVEN** a workflow that sets up pnpm
- **WHEN** the setup step is configured
- **THEN** its `cache` option is not enabled

### Requirement: The hosted game data is not cached

No workflow or action SHALL restore, fill or save the hosted game data. A test SHALL download what it reads, when it reads it.

#### Scenario: a shard downloads only what its tests read

- **GIVEN** a fresh runner
- **WHEN** a selected test reads a hosted record
- **THEN** that record is downloaded
- **AND** no hosted data is restored before the tests start

### Requirement: The cache rule is held by a test

The workflows and composite actions SHALL be checked by a test that fails when a cache save runs outside the default branch, when the combined cache action is used, or when the task cache directory goes through the Actions cache.

#### Scenario: a cache save outside the default branch fails the test

- **GIVEN** a workflow step that saves a cache without the default-branch condition
- **WHEN** the workspace test runs
- **THEN** the test fails and names the file

#### Scenario: the task cache directory in the Actions cache fails the test

- **GIVEN** a workflow step that restores or saves `node_modules/.vite/task-cache` through the Actions cache
- **WHEN** the workspace test runs
- **THEN** the test fails and names the file

### Requirement: The task cache is shared through the remote cache

A CI task SHALL be replayed from the remote cache when its fingerprint was uploaded by an earlier run, whatever runner that run used.

#### Scenario: a task replays from the remote cache

- **GIVEN** a task a push to the default branch executed and uploaded
- **WHEN** a fresh runner with an empty local cache runs the same task on the same tree
- **THEN** the task is replayed from the remote cache and does not execute

#### Scenario: an unreachable remote cache runs the task locally

- **GIVEN** a remote cache server that does not answer
- **WHEN** a task misses its local cache
- **THEN** the task executes locally
- **AND** the run does not fail on the remote error

### Requirement: Only a push to the default branch uploads to the remote cache

A CI run SHALL upload task outputs to the remote cache only on a push to the default branch, and every other run SHALL only read it.

#### Scenario: a push to the default branch uploads on a miss

- **GIVEN** a push to `ai/queue` whose task fingerprint the remote cache lacks
- **WHEN** the task has executed
- **THEN** its outputs and log are uploaded under the run's OIDC token

#### Scenario: a run on another branch reads without uploading

- **GIVEN** a run on a Renovate or pull request branch
- **WHEN** a task misses its local and remote caches
- **THEN** the task executes and nothing is uploaded
- **AND** no upload token is requested

### Requirement: The selection reuses the transforms an earlier selection made

The job that selects a push's tests SHALL restore Vitest's module cache, and on the default branch SHALL save one when none exists for the lockfile, never one for each push. No coverage shard SHALL restore or save it.

#### Scenario: the selecting job alone carries the module cache

- **GIVEN** a push run of the default branch whose lockfile has no module cache
- **WHEN** its tests are selected
- **THEN** the selecting job saves one module cache
- **AND** later runs of that lockfile restore it and save none
