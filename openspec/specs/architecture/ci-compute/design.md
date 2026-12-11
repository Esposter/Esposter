# CI compute

CI runs only what a commit still needs: `main` does not repeat the checks its commit is already getting, and what only has to be true within a day runs once a day. Which tests a push runs is [affected tests](../affected-tests/design.md).

## How it works

```mermaid
flowchart TD
  PUSH["push to main"] --> RUN{"a queue run<br/>of this commit?"}
  RUN -->|none| CHECK["every check runs"]
  RUN -->|yes| WAIT["wait for it on one machine"]
  WAIT -->|failed or cancelled| CHECK
  WAIT -->|passed| SKIP["every other job is skipped:<br/>the run is green and Deploy follows"]
```

### A commit is checked once

`main` receives only commits `ai/queue` runs, and is mostly moved while that run is still going. So the first job of a push to `main` waits for that run, which costs one machine where repeating the checks costs all of them. A skipped job blocks nothing there, since `main` requires no status check, and [Deploy](../monorepo-tooling/design.md) builds from the commit itself. A run that failed fails `main` without running the checks, which would read the same code again. A run that was cancelled, is missing or cannot be read leaves the commit checked in full.

A production deploy therefore waits for the queue's run, which is longer than a run of its own only while the queue is backed up.

### Benchmarks run with the nightly

A benchmark in CI only shows that each one still executes, so it is a job of the nightly and dispatched runs ([full suite](../full-suite/design.md)) and never of a push.

## Decisions

- **Asking only for a run that has already finished.** Rejected: `main` is moved before the commit's run ends, so over days of pushes none had finished in time and nothing was skipped.
- **Checking `main` in full after the queue's run failed.** Rejected: the same code gets the same verdict, and a flaky failure is answered by rerunning the queue's run and then `main`'s.
- **No CI on `main`.** Rejected: a deploy follows it, and a commit whose queue run was replaced still needs checking.
- **CodeQL on `ai/queue` alone.** Rejected: a newer push cancels the older scan there, so `main` can receive a commit whose scan never finished, and the scan of `main` is the one alert list for what production runs.
- **Grouping dependency updates into one branch.** Rejected: one pull request each is how what was updated is read.
- **Running a benchmark only when its file changes.** Rejected: it misses a change to the code the benchmark measures.

## Key files

| File                        | Role                                     |
| :-------------------------- | :--------------------------------------- |
| `.github/workflows/CI.yaml` | The waiting job and the conditions on it |
