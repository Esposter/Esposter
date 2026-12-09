# Tasks

Each rollout fixes its rule's sites in coherent commits, then names the rule in `vite/vueOptions.ts`. A rollout is verified
by `pnpm exec vize lint "**/*.vue"` reporting none of its rules, and by the component tests of the files it touched. The
probe is re-run after each vize release, and each new row is decided in the design's table.

## 1. Adopted now

- [x] 1.1 Name every adopt row of the design's table in `vite/vueOptions.ts`. Verified by `pnpm exec vize lint "**/*.vue"`
      reporting none of them, the only findings left being the sites of task 1.2.
- [x] 1.2 Fix the sites of `vue/v-bind-style`, which the list runs with its shorthand option and HEAD breaks: one autofix over
      the components it names. Verified by `pnpm exec vize lint "**/*.vue"` reporting none of them.

## 2. Fix rollouts, one per family

Each family names the rules the design adopted after a fix. The rules it rejects are named in the design with their reasons.

- [x] 2.1 Template structure: `vue/html-button-has-type`, `vue/html-self-closing`, `vue/no-console`,
      `vue/no-negated-condition`, `vue/no-negated-v-if-condition`, `vue/no-props-shadow`, `vue/no-static-inline-styles`,
      `vue/no-unused-refs`, `vue/no-unused-vars`, `vue/no-useless-v-bind` and `vue/slot-name-casing`. Verified by
      `pnpm exec vize lint "**/*.vue"` reporting none of them. `vue/no-unused-properties`, `vue/no-unused-script-vars` and
      `vue/no-v-for-template-key` are rejected in the design.
- [x] 2.2 Script conventions: `script/custom-event-name-casing`, `script/no-boolean-default`, `script/no-dupe-keys`,
      `script/no-required-prop-with-default`, `script/prefer-define-emits-binding`, `script/require-explicit-slots`,
      `vue/prefer-v-model`, `vue/require-macro-variable-name`, `vue/scoped-event-names`, `vue/sort-keys` and
      `vapor/prefer-static-class`. Verified by the same lint check, and by the component tests of the files touched.
      `script/consistent-props-emits-key-quotes`, `script/no-next-tick`, `script/no-with-defaults`,
      `script/prefer-ref-over-reactive`, `script/require-default-prop` and `vue/no-ref-object-reactivity-loss` are rejected in
      the design.
- [x] 2.3 Styles: `css/no-utility-classes` and `css/require-font-display`. Verified by the same lint check.
      `css/no-display-none`, `css/no-hardcoded-values` and `css/no-important` are rejected in the design.
- [x] 2.4 Accessibility and HTML: `a11y/no-autofocus`, `a11y/role-img-has-name` and `html/no-empty-palpable-content`. Verified
      by the same lint check. `ssr/no-browser-globals-in-ssr` and `ssr/no-hydration-mismatch` are rejected in the design.
- [x] 2.5 Keys: decided in the design with no rollout. `vue/no-array-index-key` and `vue/v-if-else-key` are rejected there.
- [x] 2.6 Security: decided in the design with no rollout. `vue/no-v-html` is rejected there.
- [x] 2.7 Template size: decided in the design with no rollout. `vue/max-template-complexity` is rejected there.
- [x] 2.8 Block language: `vue/block-lang`, set by its options. Verified by the same lint check.
      `vue/no-literals-in-template`, `vue/no-setup-props-reactivity-loss` and `vue/prefer-single-event-payload` are rejected in
      the design.

## 3. The probe

- [x] 3.1 Re-run the probe command in the design after each vize release, and decide each row it lists in the design's table.
      Verified by the command listing no rule the table does not decide: the current run lists 77 rules and the table decides
      all 77.
