# Tasks

## 1. Decision

- [x] 1.1 The owner picks the sentence the repository shows, the shared one or GitHub's own, recorded in this change's design. Verified by the design's "Decision needed" section naming the chosen option.

## 2. Repository description

- [x] 2.1 Apply the chosen option in `apps/infra/src/github/repository.ts`. Verified by `pnpm exec vp lint --disable-nested-config apps/infra/src/github/repository.ts` from the repository root and by the `pulumi preview` the push runs on `ai/queue`, which shows the expected `description` diff and no other change.
