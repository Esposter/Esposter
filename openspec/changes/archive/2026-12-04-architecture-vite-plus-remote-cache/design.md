# Vite+ remote cache

Built on the [CI caches](../../../specs/architecture/ci-caches/design.md) rules and the [monorepo tooling](../../../specs/architecture/monorepo-tooling/design.md) job shape. The task cache crosses CI runs through an endpoint instead of the Actions cache, so a task fingerprinted by an earlier run is replayed on any runner.

Today the composite action `run-cached-task` restores `node_modules/.vite/task-cache` from the Actions cache, runs the task, and saves the directory back when the run executed rather than replayed. Upstream has since shipped the client in a release and a reference server that implements its protocol, which meets the revisit trigger the idea waited on, a client in a release and a server to point it at, so the idea moves here from `deferred/`.

## How it works

```mermaid
flowchart TD
  Task["vp run task"] --> Local{"local cache hit?"}
  Local -->|yes| Replay["replay"]
  Local -->|no| Fetch["POST /fetch with the task fingerprint, OS and CPU architecture"]
  Fetch --> Remote{"remote hit?"}
  Remote -->|yes| Download["download outputs and log, then replay"]
  Remote -->|no| Run["run the task"]
  Fetch -->|unreachable or refused| Run
  Run --> Mode{"read-write?"}
  Mode -->|"push to the default branch"| Upload["POST /store, authorised by the run's OIDC token"]
  Mode -->|"any other run"| Done["nothing is uploaded"]
```

The server is the upstream reference implementation, a Cloudflare Worker over D1 (the index) and a private R2 bucket (the blobs), with a Cron Trigger that retires entries. It is served from a custom domain of the main domain under a generic name, never from `workers.dev`. A remote failure never fails a task: the client runs it locally and records the warning in `vp run --last-details`.

## Decisions

**The server has a generic name on a custom domain, and `workers.dev` serves nothing.** A `workers.dev` address carries the account's subdomain and is public, and a Worker that serves no HTTP needs no address. The cache is named for what it is and sits on the main domain, so it moves with the domain and not with the account. The jobs and realtime Workers, which served HTTP nowhere, had the address on by default and now switch it off. Rejected: renaming the account subdomain, which the API refuses to an API token and which every other `workers.dev` address would follow.

**The endpoint is a committed constant in the composite action, not an Actions variable and not `run.cache.remote.url`.** The URL is public and carries no secret, so a Pulumi-managed variable would add an infrastructure resource and an apply for one string. `vite.config.ts` would turn remote reads on for every developer machine, which upstream does not support yet. The composite action is the one place CI runs `vp run`, so the constant is written once. Rejected: an Actions variable through `apps/infra`, and the config key.

**Only a push to the default branch uploads, and `ai/queue` is that branch.** The server authorises an upload only for a `push` on the repository's registered default branch, and the repository's default branch is `ai/queue`, where every commit lands before `main` fast-forwards to it. `main`'s own runs therefore read what the queue uploaded, since a fingerprint names the tree and not the branch. Rejected: opting pull requests in. A pull request entry would share the namespace with the default branch's, so any branch, Renovate's included, could publish an entry a later queue build restores; upstream tracks the scoping fix and has not shipped it.

**The reference server is deployed with its own operator CLI, and no Pulumi program owns it.** `pnpm operator setup` creates or reuses the Worker, the database and the bucket by name, applies the schema, registers the repository and deploys. Rejected: the Deploy to Cloudflare button, which creates a second repository wired to Workers Builds and cannot take a custom domain; and porting it into `apps/infra`, since upstream documents no such path, so the Worker, its migrations, the bucket's lifecycle rules, the Cron Trigger and the policy rows would be ours to keep in step with a server whose API its maintainers mark as changeable. The cache is disposable, since an entry expires after a week and a lost server costs one cold run, so its operator state needs no backup beyond rerunning setup with the same names.

**Reads are public, and no cached task produces anything private.** A fetch needs no credentials, and a cached log is replayed to whoever asks. A package build writes code, which npm publishes, and the hosted game data is read by its url at run time and never enters a build's output, so no task opts out and `genshin-world`, the largest build, is shared like the rest. A task that comes to write a credential or hosted game data sets `cache: { remote: false }` and stays cached locally only. Rejected: opting `genshin-world` out, which gives up its build to guard output that holds no game data; and a private namespace behind a header secret, which the reference server does not offer and which would put a secret in every job.

**The operator's credential is an account token of its own, made in the Pulumi program.** `tok-esposter-remote-cache` holds the Workers Scripts, D1 and R2 write groups and Account Settings Read, and its value reaches ESC as one key, as every consumer's token does. Rejected: the infra token, whose value stays in the provider's state where no session reads it, and the Deploy token, which has no R2 group and reaches only the GitHub secret.

**What stays on the Actions cache is what is not a `vp` task.** The game data mirror, Vitest's module cache and the test timings are restored and saved as before, under the save rule. The test shards are not moved onto the task cache either: no shard replayed in a measured run, since a test's inputs are the whole app.

## What is deleted

- The restore step, the replay detection and the save step of `run-cached-task`, with its `save` input, which becomes the choice between `read` and `read-write`.
- The `vp-*` entries the Actions cache still holds, removed once a queue run has uploaded and a second run has replayed from the endpoint.
- The prose that describes the task cache as an Actions cache: the CI caches page, the CI job shape section, and the workflow comments that point at either.

## Key files

| File                                                                          | Role                                                                                       |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `.github/actions/run-cached-task/action.yaml`                                 | runs the task; names the endpoint and the mode instead of restoring and saving a directory |
| `.github/workflows/build-packages.yaml`                                       | the job that uploads on the default branch gets `id-token: write`                          |
| `.github/workflows/CI.yaml`                                                   | callers of the action; comments that describe the old cache                                |
| `scripts/src/workspace/ci/ciCaches.test.ts`                                   | the guard that also refuses the task cache directory in the Actions cache                  |
| `apps/infra/src/cloudflare/resources/accountTokens/tokEsposterRemoteCache.ts` | the operator's account token                                                               |
| `openspec/specs/architecture/ci-caches/design.md`                             | rewritten as built when this ships                                                         |
| `openspec/specs/architecture/vite-plus/design.md`                             | the "A remote cache" bullet moves out of what `vp` does not own                            |

## Notes

- Upstream marks the feature experimental, so its options, flags and protocol may change. The `vite-plus` bump that moves them is Renovate's, and a break shows as a cold run, never a red one, so `vp run --last-details` is where it is read.
- Cached tasks no longer receive `GITHUB_*`, `*_TOKEN` or `VP_*` variables unless a task lists them, so the remote cache's own variables are read by the client and never by a task.

## Sources

- [Vite+ remote caching guide](https://viteplus.dev/guide/remote-caching) — the modes, the OIDC upload and the opt-out taken as written.
- [Vite+ 1.9.0 release notes](https://github.com/voidzero-dev/vite-plus/releases/tag/v1.9.0) — the release that carries the client, and the environment variables it withholds from cached tasks.
- [vite-plus-remote-cache-cloudflare](https://github.com/voidzero-dev/vite-plus-remote-cache-cloudflare) — the reference server, its operator CLI, its upload policy and its retention.
