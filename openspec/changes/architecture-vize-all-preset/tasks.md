# Tasks

Each rollout is one violation list collected before any edit, its sites fixed in coherent commits, and its families added
to the `incremental` rules in `vite/vueOptions.ts`. A rollout is verified by `pnpm exec vize lint` reporting nothing for
its families, and by the component tests of the files it touched. The flip is the last task.

## 1. Membership

- [ ] 1.1 Prove which registry rules the `all` preset enables. Plant one violation per rule with no site in the tree in a
      scratch fixture outside the repository, lint it with `pnpm exec vize lint --preset all -f json`, and list the rules
      that fire. Verified by that run's output: each planted rule either fires or is recorded as not enabled by `all`.

## 2. Rollout 1: auto-fixable rules

- [ ] 2.1 Fix the auto-fixable families one at a time with `vize lint --fix` over the component globs in
      `vite/checkTasks.ts`: `vue/v-bind-style`, `vue/html-self-closing`, `vapor/prefer-static-class` and
      `script/prefer-define-emits-binding`, one commit each, then add `vue/block-lang` with the options the design names.
      Verified by `pnpm exec vize lint` reporting none of these rules, and the families joining the incremental rules.

## 3. Rollout 2: fixes by hand

- [ ] 3.1 Rollout 2a, the template-structure family in the design's table. Collect one violation list, fix each site,
      and add the family. Verified by `pnpm exec vize lint` reporting none of it, and the component tests of the files touched.
- [ ] 3.2 Rollout 2b, the script conventions. Same list, fixes and proof as 3.1. The renames of events and props are
      their own commit, since each one changes a caller.
- [ ] 3.3 Rollout 2c, the styles. Same proof as 3.1, with the styling skill's rules applied to each fix.
- [ ] 3.4 Rollout 2d, accessibility and SSR. Same proof as 3.1; the `ssr/*` sites are fixed in their components, not
      with a directive.

## 4. Rollout 3: keys

- [ ] 4.1 Fix `vue/v-if-else-key` and `vue/no-array-index-key`: a stable identifier of the item as the key, or the reason
      the list is static recorded beside it. Verified by `pnpm exec vize lint` reporting none of the two rules.

## 5. Rollout 4: sanitized HTML

- [ ] 5.1 Each `v-html` is fed only by a sanitizer's output, and its template directive names that sanitizer, as the
      `security` skill requires. Verified by `pnpm exec vize lint` and the template directive test, which fails a directive
      whose reason is missing its kind.

## 6. Rollout 5: template size

- [ ] 6.1 Split each template `vue/max-template-complexity` reports along the splitting page of `vue-component-patterns`.
      Verified by `pnpm exec vize lint` reporting none of it, and the component tests of each split file.

## 7. Open decisions

- [ ] 7.1 Decide each open row of the design, recording the decision in the design: the rule either joins a rollout as a
      family, or becomes an off row with its reason. Verified by the open table holding no row without a decision.

## 8. The flip

- [ ] 8.1 Set the preset to `all`, carry one off entry per recorded rule with its reason, and remove the `incremental`
      list's per-rule entries the flip subsumes. Verified by `pnpm exec vize lint` reporting nothing, and by planting one
      violation of an off rule to confirm the entry is needed.
