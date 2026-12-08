# Deploy saves each environment's /_nuxt build again

## Intent

The deploy's save of this build's `/_nuxt` files runs for neither environment, so the next deploy restores nothing and open tabs lose the previous release's chunks. The fix needs a decision the ci-caches guard currently blocks, so it is recorded here rather than made in a commit.

## Premise under review

The Intent and the Why below rest on a premise that does not hold. `Deploy.yaml` (the comment above the save step) and `ci-caches/design.md` both say a `workflow_run` run is on the default branch, and `ai/queue` is that branch. So `github.ref_name == 'ai/queue'` is true on every Deploy run, dev and prod alike, and the save step does run for both environments. The Intent's "runs for neither environment", the Why's "false on every run", and the Breaking answer built on them are withdrawn until the cause is known.

What settles it is a run log: the save step's `if` result and its outcome on a deploy of `main`, and the next deploy's restore log. Until then the change does not choose a fix, and the decision in `design.md` is open.

## Why

`.github/workflows/Deploy.yaml` gates the save step on `github.ref_name == 'ai/queue'`, copied from the two CI saves. A `workflow_run` run's `github.ref_name` is the default branch, so the condition is true on every run, not false (see "Premise under review"). The premise this paragraph drew from that is withdrawn. The restore keys are per environment (`web-nuxt-${CLOUDFLARE_ENV}-`), so the save must run for each environment's own deploy.

Removing the condition is the obvious fix, and it breaks `scripts/src/workspace/ci/ciCaches.test.ts`, which requires every `actions/cache/save` item to contain `github.ref_name == 'ai/queue'`. That guard encodes a rule for CI, where a save from `ai/queue` alone lets every other branch restore from it. A Deploy save is keyed per environment and restored only by the same environment's deploy, so the cross-branch reason does not reach it.

## Scope

- Decide how the guard treats a save in `Deploy.yaml` (see `design.md`).
- Then remove the broken condition, fix the step's comment, and make the guard and its design agree.

## Not in scope

- The CI saves, which keep the `ai/queue` condition.
- The restore step and the cache key shape.

## Breaking

No. The save is the only step whose behaviour changes, and it stops being a no-op.
