# Tasks

## 1. The check

- [ ] 1.1 Extend the directive-reason rule so a script directive's reason opens with one of the four kinds, accepting a loop rule's named shape as an exception, and an upstream reason also names its tracker reference. Verify: tests named after the scenarios "A reason that opens with a kind", "A reason that opens with no kind", "A loop reason that opens with a shape" and "An upstream reason without its issue", written first and seen failing.
- [ ] 1.2 Extend the template reason test with the same kinds. Verify: a test named after the scenario "A template directive with no kind", written first and seen failing.

## 2. The rewrite

- [ ] 2.1 Classify the census's repeated reasons into the four kinds by reading. A cluster that fits none is a rule bug: send it back to the rule-fixes part and fix the rule. Verify: every cluster has a kind or has been fixed at its rule, and `pnpm ai:sweep:directives` ranks no reason that fits none.
- [ ] 2.2 Rewrite every existing reason by cluster with a throwaway script, delegated as a bounded job whose done definition is the lint, then turn the check on for the whole tree. Verify: the root lint passes with the kind check on, and the census lists every directive with a kind.

## 3. The specs and skills

- [ ] 3.1 Write the admission test and the four kinds into the oxlint skill, the plugin decision tree's repeated-reason gate, the stale-directive page, the formatting skill's directive note and the owners table. Verify: the workspace citation and stale-name tests pass and a search of the skills for the old free-text-reason wording finds nothing.
- [ ] 3.2 Rewrite the lint-toolchain design's directives section to point at the capability that owns the kinds, and write that capability's design as built at archive. Verify: `pnpm exec openspec validate architecture-lint-redesign-directive-policy --strict --no-interactive` passes and the duplicate-prose test passes.
