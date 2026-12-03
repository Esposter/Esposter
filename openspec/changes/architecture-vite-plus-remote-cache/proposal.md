# Vite+ remote cache

## Why

CI carries `vp`'s task cache between runs by hand: a composite action restores a directory from the Actions cache by key prefix, runs the task, greps the log for a replay line to decide whether anything is worth saving, and saves the directory back from two branches. The Actions cache is the shared resource that pushed the pnpm store out of CI, evicts by least recent use under one ten-gigabyte cap, and is scoped by branch, which is why the save rule and its guard test exist at all.

Vite+ now ships the standard answer: `vp run` reads and writes task outputs and logs through a remote cache server, authenticating uploads with the run's GitHub OIDC token. This repository already has what it needs: a public repository, a Cloudflare account, and tasks whose fingerprints are traced and stable.

## What changes

- A reference cache server runs in our Cloudflare account, and CI points `vp run` at it. Pushes to the default branch upload on a miss; every other run only reads.
- The hand-written restore, replay detection and save around `vp run` are deleted, and the old `vp-*` Actions cache entries with them.
- The save rule and its guard keep governing the caches that remain: the game data mirror, Vitest's module cache and the test timings.

## Capabilities

- `architecture/ci-caches` — where a task's cache lives, who may upload to it, and what must never enter it.

## Not in scope

Sharing the cache with developer machines (upstream marks it work in progress), and the Vitest shards, which never replayed a task.
