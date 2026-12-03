# Tasks

## 1. The server

- [x] 1.1 Deploy the reference server into the Cloudflare account with its operator CLI, naming the Worker, the database and the bucket, registering this repository and its default branch, with pull request uploads left off. The person who holds the Cloudflare token runs `pnpm operator setup`; the session cannot. Verify, as a one-time job with no suite: `pnpm operator status` reports the namespace, and an anonymous `POST` to `/store` answers 401 "Invalid credentials".
- [x] 1.2 Write the printed endpoint, without a trailing slash, as the constant of the composite action. Verify: `vp run --dry-run build:packages` from a runner shell with the mode read prints the endpoint's lookups and no error.

## 2. The client

- [x] 2.1 Audit every cached task for output that is not public, starting with the library build that holds the game data package. Verify, as a one-time audit with no suite: the `genshin-world` build writes only code (JavaScript, declarations and one stylesheet), the game data is read by url at run time, and the parity page's build is not run in CI, so no task sets `cache.remote` false.
- [x] 2.2 Replace the restore, the replay detection and the save of `run-cached-task` with the endpoint and a mode: read-write only for a push to the default branch, read for every other run, and read for a caller that formerly passed `save: false`. Verify: tests named after the scenarios "a push to the default branch uploads on a miss" and "a run on another branch reads without uploading", written first and seen failing, read the action's mode expression.
- [x] 2.3 Grant `id-token: write` to the jobs that can run a task in read-write mode: the callers of `build-packages`, `format`, `check` and `build-packages` itself. Verify: the second run of 2.4 uploads, since a job without the permission only warns and never uploads.
- [x] 2.4 Land the change and let two queue runs follow it, the second on a tree the first already built. Verify, as a one-time job with no suite: the second run's log reads "remote cache hit, replaying" for the library build, which holds "a task replays from the remote cache", and `vp run --last-details` shows no remote warning.
- [x] 2.5 Point the action at an address nothing answers on. Verify, as a one-time job with no suite: with the read mode and an unreachable endpoint, `vp run format:check` exits 0 with every task successful and the log counting the remote fetch as a miss, which holds "an unreachable remote cache runs the task locally".

## 3. The guard

- [x] 3.1 Teach `ciCaches.test.ts` to refuse `node_modules/.vite/task-cache` in any Actions cache step, and keep every other save under the saving-branch condition. Verify: tests named after the scenarios "the task cache directory in the Actions cache fails the test" and "a cache save outside the saving branches fails the test", written first and seen failing, then the workspace suite passes. The two mirror scenarios, "a run on ai/queue saves its caches" and "a run on another branch restores without saving", stay held by the same file.

## 4. The cleanup

- [x] 4.1 Delete the `vp-*` entries the Actions cache still holds, after 2.4 shows a replay. Verify, as a one-time job with no suite: `gh cache list --key vp-` prints nothing afterwards, and the next queue run still replays from the endpoint.
- [x] 4.2 Rewrite the CI caches page and the CI job shape section as built, and sweep the workflow comments and the ledgers for the old description of the task cache. Verify: the citation tests pass and a grep of `openspec`, `.agents` and `.github` for `task-cache` names only the guard, the local cache directory of a checkout and the pages that describe them.
- [x] 4.3 Archive the change. Verify: `pnpm exec openspec archive architecture-vite-plus-remote-cache --yes` merges the delta into the CI caches spec, and the remote-cache link in the [Vite+ design](../../../specs/architecture/vite-plus/design.md)'s "What `vp` does not own" section is repointed from this change folder to its `changes/archive/<date>-architecture-vite-plus-remote-cache/design.md`, as the other specs' links to archived changes are.
