# Tasks

## Guard

- [ ] **The guard admits a Deploy save keyed by environment and rejects one that is not.** Write the case first in `scripts/src/workspace/ci/ciCaches.test.ts`, then see it fail: a `Deploy.yaml` save without the CI condition passes only when its key carries `CLOUDFLARE_ENV`, and a save elsewhere still fails without the condition. Verify with `pnpm test src/workspace/ci/ciCaches.test.ts --run` from `scripts`.

## Deploy

- [ ] **The web Worker's /\_nuxt save runs for each environment's deploy.** Remove the `if:` from the save step in `.github/workflows/Deploy.yaml` and rewrite its comment to say the key is per environment and the step keeps the default `success()`. Verify with the guard above passing and `vp run lint` from the repository root.

## Design of record

- [ ] **The ci-caches design states the Deploy exemption.** Update `openspec/specs/architecture/ci-caches/design.md`'s "What the regression test checks" and its `Key files` row for `Deploy.yaml` to match the guard. Verify by reading the section against the test.
