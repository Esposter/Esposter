# CI caches

Which CI runs save a cache, and which only read one. A cache is written from the default branch, `ai/queue`, alone, and every other branch restores what it saved. Neither the pnpm store nor the hosted game data is cached, and the `vp` task cache is no Actions cache: it lives on a remote cache server of our own. The requirements of record are in `spec.md`.

## Why the branches split

GitHub scopes a cache to the branch that wrote it, and a run reads only its own branch's caches and the default branch's. A cache written on a Renovate or pull request branch therefore serves that branch alone. Every such write still counts toward the repository's ten-gigabyte cap, and the cap evicts the least recently used entry, so a write that no other run will read pushes out one that will.

`ai/queue` is the default branch, the one scope every run can read, so it alone writes. `main` only ever fast-forwards to its commits, so a save there would copy what `main` can already read.

## How it works

```mermaid
flowchart TD
  Run["a workflow run"] --> Restore["restore the newest cache it can see:<br/>its own branch, then the default branch"]
  Restore --> Exact{"exact key hit?"}
  Exact -->|yes| Skip["nothing is saved"]
  Exact -->|no| Work["the job's work fills the cache"]
  Work --> Branch{"the default branch?"}
  Branch -->|yes| Save["save under the key"]
  Branch -->|no| Nothing["the run saves nothing"]
```

The repository's own steps cache three things: Vitest's module cache, the test timings the shards split by ([monorepo tooling](../monorepo-tooling/design.md)), and each environment's last `/_nuxt` build, which only that environment's next deploy reads so open tabs keep their files ([static assets](../static-assets/design.md)).

The module cache holds Vitest's persisted transforms, and what it saves is the selection. To find the tests a push affects, the `Select Tests` job walks the imports of every test file, and reading the transforms from the cache takes that walk from over a minute to some seconds. It is keyed on the lockfile alone, so one copy of some tens of megabytes is kept for each version of it: that job restores it, and on the default branch saves it when the lockfile has none yet and the selection walked the imports. A key naming the commit would add a copy on every push. The shards run the files they are given and carry no cache. An entry inside it is keyed on what its transform read, so one written for an earlier commit is reused as it stands, and the key takes in what Nuxt adds to it ([runner settings](../../../../.agents/skills/testing/references/running-the-suite.md)).

## The task cache

`vp run` replays a task from its own local cache, and on a local miss asks a remote cache server whether another run already executed it. The question carries the task's fingerprint, the operating system and the CPU architecture, so a hit means the same inputs on the same platform, whichever runner and branch produced it. A hit downloads the task's outputs and log into the local cache and replays them. The composite action `run-cached-task` is where CI configures the remote task cache, including the server endpoint and mode.

```mermaid
flowchart TD
  Run["vp run task"] --> Local{"local hit?"}
  Local -->|yes| Replay["replay"]
  Local -->|no| Ask["ask the server with fingerprint, OS and architecture"]
  Ask --> Remote{"remote hit?"}
  Remote -->|yes| Download["download outputs and log, then replay"]
  Remote -->|"no, or the server fails"| Exec["execute the task"]
  Exec --> Mode{"read-write?"}
  Mode -->|"push to the default branch"| Upload["upload under the run's OIDC token"]
  Mode -->|"any other run"| Skip["nothing is uploaded"]
```

The mode is `read-write` only for a push to the default branch, `ai/queue`, from a caller that saves, and `read` for every other run. The server authorises an upload only for a push on the repository's registered default branch, so `main` and Renovate branches read what the queue uploaded. The upload credential is the run's GitHub OIDC token, which `vp` requests only in `read-write` mode, so the jobs that can run in that mode hold `id-token: write` and no secret reaches a job. A failure of the server, or a job without the permission, never fails a task: `vp` executes it and records the warning in `vp run --last-details`, so a broken cache reads as a cold run.

The server is the upstream reference implementation on Cloudflare: a Worker over D1 for the index and a private R2 bucket for the blobs, with a Cron Trigger that retires entries after a week. It is named for what it is and served from a custom domain of the main domain, never from `workers.dev`. Its operator CLI is run by hand, with the account token `tok-esposter-remote-cache` that the Pulumi program makes ([Cloudflare tokens](../../infra/cloudflare-tokens/design.md)). Its namespace admits uploads from no pull request, since an entry from a branch would share the namespace with the default branch's and a later queue build could restore it.

A fetch needs no credentials, so what a task writes and prints is readable by anyone. No cached task produces anything private: a package build writes code that npm publishes, and the hosted game data is read by its url at run time and never enters a build's output. A task that came to write a credential or game data would set `cache: { remote: false }` and stay in the local cache.

## Operating the server

The server's operator CLI lives in the upstream repository, cloned to a scratch directory and installed there, and is run from it with the operator token in that command's environment and nothing else. The token is the stack output `remoteCacheApiToken`, read with `pulumi stack output remoteCacheApiToken --show-secrets` inside the command that needs it, and the account id is `CLOUDFLARE_ACCOUNT_ID` from `@esposter/db-schema`. `operator status` reports the namespace's policy and usage, `operator upgrade` applies the checked-out release's migrations and deploys its Worker, and `operator setup` with the same name, namespace, repository and origin creates or reuses the resources it finds, which is all the recovery the cache needs since an entry expires after a week. Upstream advises backing up the generated operator file; this deployment keeps none, since the file holds resource ids and no secret and setup rebuilds it.

## What the regression test checks

`scripts/src/workspace/ci/ciCaches.test.ts` scans every workflow and composite action. It fails if a file uses the combined cache action, which saves on every run, if a cache save step lacks the default-branch condition, or if a step moves the `vp` task cache directory through the Actions cache. It also reads the action's mode, which must be `read-write` only for a caller that saves during a push to the default branch. It names the file, so a new save added without the condition fails the workspace suite.

## Key files

| File                                                                          | Role                                                                                            |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `.github/actions/run-cached-task/action.yaml`                                 | runs a task against the remote cache; names the endpoint and the `read` or `read-write` mode    |
| `.github/workflows/CI.yaml`                                                   | the selecting job restores and saves the module cache, and the merge job saves the test timings |
| `.github/workflows/Deploy.yaml`                                               | restores the previous release's `/_nuxt` files and saves this build's                           |
| `scripts/src/workspace/ci/ciCaches.test.ts`                                   | the guard: no combined cache action, gated saves, no task cache in the Actions cache, the mode  |
| `apps/infra/src/cloudflare/resources/accountTokens/tokEsposterRemoteCache.ts` | the operator's account token                                                                    |

## Notes

- A branch's first run finds no cache of its own and falls back to the default branch's.
- The lockfile verification cache that `pnpm/setup` saves on every branch is one small entry per lockfile and branch, so a run on another branch still saves that entry. CodeQL's internal cache is not written by this repository's workflows. Neither is governed by this rule.

## Settled

- **The task cache is not an Actions cache.** It was restored by key prefix and saved after any run that executed a task, from the default branch and `ai/queue`, with a log grep deciding whether a run had replayed. That shared the ten-gigabyte cap with every other entry, scoped each copy to the branch that wrote it, and needed a save rule and a hand-written replay test. The remote cache replaces all of it. Rejected: keeping the Actions cache as a fallback beside the server, which keeps the code that decided when to save for a failure the client already survives by running the task.
- **Pull requests do not upload to the remote cache.** Rejected: opting them in, which lets any branch publish an entry that a default-branch build later restores.

- **The hosted game data is not cached.** It was kept as a mirror, filled ahead of the shards and keyed on the locks. Each new save started from the one before it and nothing removed an object, so it grew to the repository's whole ten-gigabyte cap, evicted every other entry and then itself, and cost minutes in each job that restored it. A test already downloads a record it lacks and keeps it by hash, so a runner now pays for what its selected tests read. Rejected: pruning the mirror to the lock, or only looking the key up in the job that filled it, each of which keeps a key, a fill and a save rule for downloads a run mostly never needs.
- **The pnpm store is not cached.** It was kept under the lockfile's hash by a hand-written restore and save, and the setup action's own `cache: true` was weighed as the replacement. Both are rejected. The store was about three gigabytes compressed, so every job paid over a minute to restore it whatever it installed: the format job restored it to install the root project alone in seconds, and each lockfile version held a third of the repository's ten-gigabyte cap. A job now installs from the registry only what its filter selects. `cache: true` was turned down on its own account: its save key carries a random identifier per job, so every parallel job that changes the store writes its own copy, and it saves at the end of the job, which a superseding push can cancel.
- **One module cache, carried by the selecting job.** Rejected: dropping the cache, tried on the evidence of runs of every test file, where it saves little, which left each selection walking the graph cold for over a minute. Rejected: the merge job saving the union of the shards' transforms, which cost more to move than it saved.
- **The save condition is written in each save step, not in a composite action.** A composite holding the save would carry its own `if:`, and each caller keeps its own clauses either way, so a wrapper moves the expression rather than stating it once. `ciCaches.test.ts` holds every save to the condition.
