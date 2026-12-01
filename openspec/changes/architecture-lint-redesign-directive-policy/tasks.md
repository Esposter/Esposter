# Tasks

## 1. The check

- [x] 1.1 Extend the directive-reason rule so a script directive's reason opens with one of the four kinds, accepting a loop rule's named shape as an exception, and an upstream reason also names its tracker reference. Verify: tests named after the scenarios "A reason that opens with a kind", "A reason that opens with no kind", "A loop reason that opens with a shape" and "An upstream reason without its issue", written first and seen failing.
- [x] 1.2 Extend the template reason test with the same kinds. Verify: a test named after the scenario "A template directive with no kind", written first and seen failing.

## 2. The rewrite

- [ ] 2.1 Classify the census's repeated reasons into the four kinds by reading. A cluster that fits none is a rule bug: send it back to the rule-fixes part and fix the rule. Verify: every cluster has a kind or has been fixed at its rule, and `pnpm ai:sweep:directives` ranks no reason that fits none.
- [ ] 2.2 Rewrite every existing reason by cluster with a throwaway script, delegated as a bounded job whose done definition is the lint, then turn the check on for the whole tree. Verify: the root lint passes with the kind check on, and the census lists every directive with a kind.
  - **Handoff (open).** The rewrite is landed and the whole-tree lint is green with the kind check off, but the check stays off in `oxlint.config.ts` until these directives are resolved. Each has no kind that its reason honestly fits, and the decision for each is the owner's:
    - `apps/web/server/trpc/routers/message/index.ts`, `createTyping`, `trpc-procedure/require-query-verb`. A query that emits a realtime event, under a name that is not a `read`, `search` or `generate` verb. The rule is right about the name. Decision: rename the procedure, which moves the client call in `useCreateTyping.ts` and its mocks, or make it a mutation and keep achievements off typing. Neither is a kind.
    - `apps/web/server/trpc/liveTopicWakeCheckGlobal.ts`, `error-handling/no-bare-error`. A harness failure with no operation to name, and no `Operation` value fits it. Decision: an override for that one harness file with its comment, or a new `Operation` value.
    - `packages/genshin-world/src/services/kit/travelerKit.test.ts`, `oxc/approx-constant` on `0.434`, the wiki's talent multiplier and not `LOG10E`. A named constant is still flagged, so the rule misreads the data. Decision: a one-file override for the fixture, or the expected values written as data the rule does not read.
    - `apps/web/app/components/Post/VoteButton.vue`, a template directive on `vue/no-restricted-syntax` for `deleteLike`, whose reason fits no kind. The template test cannot read a two-line directive, so it passes. Decision: rename the template's call to the toggle it is, if the destructive-confirmation ban's intent is met, or an exception the ban names.
    - Also the plugin test "enables every rule a plugin defines" is red at HEAD while the rule is off, and it clears when the rule turns on.

## 3. The specs and skills

- [x] 3.1 Write the admission test and the four kinds into the oxlint skill, the plugin decision tree's repeated-reason gate, the stale-directive page, the formatting skill's directive note and the owners table. Verify: the workspace citation and stale-name tests pass and a search of the skills for the old free-text-reason wording finds nothing.
- [x] 3.2 Rewrite the lint-toolchain design's directives section to point at the capability that owns the kinds, and write that capability's design as built at archive. Verify: `pnpm exec openspec validate architecture-lint-redesign-directive-policy --strict --no-interactive` passes and the duplicate-prose test passes.
