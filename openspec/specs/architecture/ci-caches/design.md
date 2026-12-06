# CI caches

Which CI runs save a cache, and which only read one. A cache is written from the default branch and `ai/queue`, and every other branch restores what those two saved. The game-data mirror is keyed on its content, so a save happens only when that key is new. The pnpm store is not cached at all, and the `vp` task cache is no Actions cache: it lives on a remote cache server of our own. The requirements of record are in `spec.md`.

## Why the branches split

GitHub scopes a cache to the branch that wrote it, and a run reads only its own branch's caches and the default branch's. A cache written on a Renovate or pull request branch therefore serves that branch alone. Every such write still counts toward the repository's ten-gigabyte cap, and the cap evicts the least recently used entry, so a write that no other run will read pushes out one that will. The mirror of the game data is the entry the coverage shards depend on, and when it was evicted each run downloaded it again from the dev account.

`main` is the one scope every run can read, and `ai/queue` is the scope most runs write. So those two write, and the rest read.

## How it works

```mermaid
flowchart TD
  Run["a workflow run"] --> Restore["restore the newest cache it can see:<br/>its own branch, then the default branch"]
  Restore --> Exact{"exact key hit?"}
  Exact -->|yes| Skip["nothing is saved"]
  Exact -->|no| Work["the job's work fills the cache"]
  Work --> Branch{"default branch or ai/queue?"}
  Branch -->|yes| Save["save under the content key"]
  Branch -->|no| Nothing["the run saves nothing"]
```

The game-data mirror is keyed on the hashes of every records product's lock, since the mirror holds records alone ([hosted assets](../hosted-assets/design.md)). The list is `getMirroredHostedAssetProducts`, which `pnpm hosted-assets lock-paths` prints as one repository path per lock, and the `game-data-mirror-key` action hashes exactly the files that list names, so a records product declared later changes the key with no workflow edit. Both jobs that read the key run the lister after the libraries' output is on disk, since it imports them: `build-packages` after its build, and the coverage shards after `setup-packages` downloads the `package-builds` artifact. `build-packages` fills the mirror and saves it under that key.

Each coverage shard restores and saves Vitest's module cache, its persisted transforms, keyed on the shard, the lockfile and the commit, and restored from the newest entry under the same shard and lockfile. An entry inside it is keyed on what its transform read, so one written for an earlier commit is reused as it stands. Nuxt adds its auto-imports and components to the key, without which a moved composable left its callers importing the old file. A lockfile change starts the cache over, which is also what keeps entries no file names any more from accumulating. The save runs whether the suite passed or failed, since a failing suite transformed its modules all the same.

## The task cache

`vp run` replays a task from its own local cache, and on a local miss asks a remote cache server whether another run already executed it. The question carries the task's fingerprint, the operating system and the CPU architecture, so a hit means the same inputs on the same platform, whichever runner and branch produced it. A hit downloads the task's outputs and log into the local cache and replays them. The composite action `run-cached-task` is the one place CI runs `vp run`, and it names the server's endpoint and the mode.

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

`scripts/src/workspace/ci/ciCaches.test.ts` scans every workflow and composite action. It fails if a file uses the combined cache action, which saves on every run, if a cache save step lacks the default-branch-and-`ai/queue` condition, or if a step moves the `vp` task cache directory through the Actions cache. It also reads the action's mode, which must be `read-write` only for a caller that saves on the default branch. It names the file, so a new save added without the condition fails the workspace suite. It also fails if the game-data mirror key's action names a lock file instead of reading the paths `pnpm hosted-assets lock-paths` prints.

## Key files

| File                                                                          | Role                                                                                                                            |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `.github/actions/run-cached-task/action.yaml`                                 | runs a task against the remote cache; names the endpoint and the `read` or `read-write` mode                                    |
| `.github/actions/game-data-mirror-key/action.yaml`                            | hashes every lock `pnpm hosted-assets lock-paths` lists, and names the mirror's key                                             |
| `scripts/src/services/hostedAssets/getHostedAssetLockPaths.ts`                | the repository path of every records product's lock, the list the key hashes                                                    |
| `.github/workflows/build-packages.yaml`                                       | restores the game-data mirror everywhere; fills and saves it on the two                                                         |
| `.github/workflows/CI.yaml`                                                   | the coverage shards restore the mirror and never save it, and restore and save the Vitest module cache                          |
| `scripts/src/workspace/ci/ciCaches.test.ts`                                   | the guard: no combined cache action, gated saves, no task cache in the Actions cache, the mode, the mirror key reads the lister |
| `apps/infra/src/cloudflare/resources/accountTokens/tokEsposterRemoteCache.ts` | the operator's account token                                                                                                    |

## Notes

- A branch's first run finds no cache of its own and falls back to the default branch's, so a Renovate or pull request branch's first run reads `main`'s mirror, and fetches only what their lock adds.
- A cache is evicted by least recent use once the repository passes its cap, so the mirror survives because the two saving branches read it on every run.
- The lockfile verification cache that `pnpm/setup` saves on every branch is one small entry per lockfile and branch, so a run on another branch still saves that entry. CodeQL's internal cache is not written by this repository's workflows. Neither is governed by this rule.

## Settled

- **The task cache is not an Actions cache.** It was restored by key prefix and saved after any run that executed a task, from the default branch and `ai/queue`, with a log grep deciding whether a run had replayed. That shared the ten-gigabyte cap with every other entry, scoped each copy to the branch that wrote it, and needed a save rule and a hand-written replay test. The remote cache replaces all of it. Rejected: keeping the Actions cache as a fallback beside the server, which keeps the code that decided when to save for a failure the client already survives by running the task.
- **Pull requests do not upload to the remote cache.** Rejected: opting them in, which lets any branch publish an entry that a default-branch build later restores.

- **The pnpm store is not cached.** It was kept under the lockfile's hash by a hand-written restore and save, and the setup action's own `cache: true` was weighed as the replacement. Both are rejected. The store was about three gigabytes compressed, so every job paid over a minute to restore it whatever it installed: the format job restored it to install the root project alone in seconds, and each lockfile version held a third of the repository's ten-gigabyte cap. A job now installs from the registry only what its filter selects. `cache: true` was turned down on its own account: its save key carries a random identifier per job, so every parallel job that changes the store writes its own copy, and it saves at the end of the job, which a superseding push can cancel.
- **One Vitest module cache for every shard, the merge job saving the union of their transforms.** Rejected after it ran. The shards split their files by recorded time, so a file moves between shards from run to run, and the union was meant to keep every shard warm whatever it drew. Measured on `ai/queue` (runs 45388733640 to 45395100333), the shards' test steps summed 1,990–2,161 seconds against 1,687–1,951 for the per-shard caches before it, so it bought nothing, while each shard spent about 25 seconds uploading its 83 MB copy and the merge job, the end of the run's critical path, spent about 110 more downloading and merging eight of them.
- **The save condition is written in each save step, not in a composite action.** A composite holding the save would carry its own `if:`, and the Vitest module cache saves after a failed suite (`!cancelled()`), which that inner step would have to restate with `always()`. The callers keep their own `cache-hit` and `!cancelled()` clauses either way, so a wrapper moves the expression rather than stating it once. `ciCaches.test.ts` holds every save to the condition.
