# Tasks

Each rollout fixes its rule's sites in coherent commits, then names the rule in `vite/vueOptions.ts`. A rollout is verified
by `pnpm exec vize lint "**/*.vue"` reporting none of its rules, and by the component tests of the files it touched. The
probe is re-run after each vize release, and each new row is decided in the design's table.

## 1. Adopted now

- [x] 1.1 Name every adopt row of the design's table in `vite/vueOptions.ts`. Verified by `pnpm exec vize lint "**/*.vue"`
      reporting none of them, the only findings left being the sites of task 1.2.
- [ ] 1.2 Fix the sites of `vue/v-bind-style`, which the list runs with its shorthand option and HEAD breaks: one autofix over
      the components it names. Verified by `pnpm exec vize lint "**/*.vue"` reporting none of them.

## 2. Fix rollouts, one per family

- [ ] 2.1 Template structure: `vue/html-button-has-type`, `vue/html-self-closing`, `vue/no-console`,
      `vue/no-negated-condition`, `vue/no-negated-v-if-condition`, `vue/no-props-shadow`, `vue/no-static-inline-styles`,
      `vue/no-unused-properties`, `vue/no-unused-refs`, `vue/no-unused-script-vars`, `vue/no-unused-vars`, `vue/no-useless-v-bind`,
      `vue/no-v-for-template-key` and `vue/slot-name-casing`. Verified by `pnpm exec vize lint "**/*.vue"` reporting none of them.
- [ ] 2.2 Script conventions: `script/consistent-props-emits-key-quotes`, `script/custom-event-name-casing`,
      `script/no-boolean-default`, `script/no-dupe-keys`, `script/no-next-tick`, `script/no-required-prop-with-default`,
      `script/no-with-defaults`, `script/prefer-define-emits-binding`, `script/prefer-ref-over-reactive`,
      `script/require-default-prop`, `script/require-explicit-slots`, `vue/no-ref-object-reactivity-loss`, `vue/prefer-v-model`,
      `vue/require-macro-variable-name`, `vue/scoped-event-names`, `vue/sort-keys` and `vapor/prefer-static-class`. Verified by the
      same lint check, and by the component tests of the files touched.
- [ ] 2.3 Styles: `css/no-display-none`, `css/no-hardcoded-values`, `css/no-important`, `css/no-utility-classes` and
      `css/require-font-display`. Verified by the same lint check.
- [ ] 2.4 Accessibility, SSR and HTML: `a11y/no-autofocus`, `a11y/role-img-has-name`, `html/no-empty-palpable-content`,
      `ssr/no-browser-globals-in-ssr` and `ssr/no-hydration-mismatch`. Verified by the same lint check.
- [ ] 2.5 Keys: `vue/no-array-index-key` and `vue/v-if-else-key`. Each key is a stable identifier of its item, or a static list
      keeps a directive naming why. Verified by the same lint check.
- [ ] 2.6 Security: `vue/no-v-html`, each `v-html` fed only by a sanitizer's output and its directive naming that sanitizer.
      Verified by the same lint check, and the template directive test.
- [ ] 2.7 Template size: `vue/max-template-complexity`, each over-complex template split along the splitting page of
      `vue-component-patterns`. Verified by the same lint check.
- [ ] 2.8 Emits, literals and reactivity, with `vue/block-lang` set by its options: `vue/block-lang`,
      `vue/no-literals-in-template`, `vue/no-setup-props-reactivity-loss` and `vue/prefer-single-event-payload`. Verified by the
      same lint check.

## 3. The probe

- [ ] 3.1 Re-run the probe command in the design after each vize release, and decide each row it lists in the design's table.
      Verified by the command listing no rule the table does not decide.
