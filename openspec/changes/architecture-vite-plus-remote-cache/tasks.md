# Tasks

## 1. The server

- [ ] 1.1 Deploy the reference server into the Cloudflare account with its operator CLI, naming the Worker, the database and the bucket, registering this repository and its default branch, with pull request uploads left off. The person who holds the Cloudflare token runs `pnpm operator setup`; the session cannot. Verify, as a one-time job with no suite: `pnpm operator status` reports the namespace, and an anonymous `POST` to `/store` answers 401 "Invalid credentials".
- [ ] 1.2 Write the printed endpoint, without a trailing slash, as the constant of the composite action. Verify: `vp run --dry-run build:packages` from a runner shell with the mode read prints the endpoint's lookups and no error.

## 2. The client

- [ ] 2.1 Audit every cached task for output that is not public, starting with the library build that holds the game data package, and set `cache.remote` to false where output could carry hosted game data, a token or a private path. Verify: a test named after the scenario "a task that can write game data stays local", written first and seen failing, reads each task's cache entry and fails when a task whose package declares hosted assets leaves `remote` on.
- [ ] 2.2 Replace the restore, the replay detection and the save of `run-cached-task` with the endpoint and a mode: read-write only for a push to the default branch, read for every other run, and read for a caller that formerly passed `save: false`. Verify: tests named after the scenarios "a push to the default branch uploads on a miss" and "a run on another branch reads without uploading", written first and seen failing, read the action's mode expression.
- [ ] 2.3 Grant `id-token: write` to the jobs that run a task in read-write mode, and no other job. Verify: the same suite holds "a run on another branch reads without uploading" by failing when a job outside the uploading callers carries the permission.
- [ ] 2.4 Run `build:packages` twice on the queue and once on a fresh runner. Verify, as a one-time job with no suite: the second run's log reads "remote cache hit, replaying" for the scenarios "a task replays from the remote cache", and `vp run --last-details` shows no remote warning.
- [ ] 2.5 Point the action at an address nothing answers on a scratch branch. Verify, as a one-time job with no suite: the scenario "an unreachable remote cache runs the task locally" holds, since every task executes and the run is green.

## 3. The guard

- [ ] 3.1 Teach `ciCaches.test.ts` to refuse `node_modules/.vite/task-cache` in any Actions cache step, and keep every other save under the saving-branch condition. Verify: tests named after the scenarios "the task cache directory in the Actions cache fails the test" and "a cache save outside the saving branches fails the test", written first and seen failing, then the workspace suite passes. The scenarios "a run on ai/queue saves its caches" and "a run on another branch restores without saving" stay held by the same file for the mirror.

## 4. The cleanup

- [ ] 4.1 Delete the `vp-*` entries the Actions cache still holds, after 2.4 shows a replay. Verify, as a one-time job with no suite: `gh cache list --key vp-` prints nothing afterwards, and the next queue run still replays from the endpoint.
- [ ] 4.2 Rewrite the CI caches page and the CI job shape section as built, and sweep the workflow comments and the ledgers for the old description of the task cache. Verify: the citation tests pass and a grep of `openspec`, `.agents` and `.github` for `task-cache` names only the guard.
- [ ] 4.3 Archive the change. Verify: `pnpm exec openspec archive architecture-vite-plus-remote-cache --yes` merges the delta into the CI caches spec, and the remote-cache link in the [Vite+ design](../../specs/architecture/vite-plus/design.md)'s "What `vp` does not own" section is repointed from this change folder to its `changes/archive/<date>-architecture-vite-plus-remote-cache/design.md`, as the other specs' links to archived changes are.
