# Vize rule probe

The vize template lint runs the rules its `incremental` list names in `vite/vueOptions.ts`. Vize's registry holds more
lint rules than that list, and the list grows by one rule at a time, each named after a look at what the rule would
flag here. This page is that look, repeated on every vize release. The probe is a command that lists the registry's rules
the list does not yet name, and each rule it lists is decided in the table below: adopted by name now, adopted after a fix,
or rejected with its reason.

## How it works

The `all` preset is used as the probe, not as the setting. Running it over the whole repository reports every rule that
fires somewhere, and the registry gives the rules that fire nowhere. A rule with no hits costs nothing to name, so each one
that is not rejected is named now and keeps the door shut for a later change. A rule with hits is named only once its
sites are fixed, in a rollout of its own.

```mermaid
flowchart TD
  PROBE["probe: the registry's lint rules the list does not name"] --> HITS{"hits over the whole repository"}
  HITS -->|none| ADOPT["adopt: named in vite/vueOptions.ts now"]
  HITS -->|some| CHOICE{"fix or reject"}
  CHOICE -->|fix| ROLL["rollout: each site fixed, then the rule named"]
  CHOICE -->|reject| RECORD["reject: the one-line reason stays in the table"]
  ADOPT --> LINT["pnpm exec vize lint over every component"]
  ROLL --> LINT
  RECORD --> PROBE
```

## The probe command

The list of rules the probe would add over the current list is one command line, run from the repository root:

```bash
comm -23 <(pnpm exec vize explain --list 2>/dev/null | grep -v -E '^(compiler|type|ts|vize:|L3V)' | sort -u) <(grep -oE '"[a-z0-9-]+/[a-zA-Z0-9-]+"' vite/vueOptions.ts | tr -d '"' | sort -u)
```

The first half is the registry's lint rules, with the compiler's own codes, the type-checker's codes and the cross-file
analysis left out. The second half is every rule name the list holds, so the output is the rules not yet named. Hit counts
come from `pnpm exec vize lint --preset all -f json "**/*.vue"`, which runs each rule with its default options. A rule the
list configures is never a candidate, so the probe's defaults never stand in for a configured rule.

Three limits follow from the method. The type-aware rules run only under `--type-aware`, so the probe does not count them.
The registry is the source of the candidates, not the preset's compiled membership, which vize does not publish; a rule the
preset leaves out is probed the same way and costs nothing when named. And the hit counts are the tree's at the time they
were taken, so the same command run later reads the tree as it then is.

## End state

The preset stays `incremental`, and the rule list in `vite/vueOptions.ts` is the lint's whole rule set. The `all` preset is
never switched on, since turning on a rule nobody chose is the failure the list exists to prevent. Each vize release is
probed by hand with the command above, and each new row is decided in this table's form. No job runs it on a schedule.

## Decisions

Every row is a rule the list does not name, so the table is the probe's whole output at the time it was taken. Hits
are magnitudes of that run. An **adopt** row is named in `vite/vueOptions.ts` by this change. An **adopt after a fix** row
is named once its fix lands, in the rollout the tasks give. A **reject** row stays out, and its reason is the whole record.

Known rejections, not to be re-proposed: `vue/valid-template-root` and `vue/no-empty-component-block`. Vue needs the empty
template block, which a test pins.

## The probe table

| Rule                                                  | Hits      | Decision          | Fix, or reason for rejection                                                                                                         |
| :---------------------------------------------------- | :-------- | :---------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| `a11y/anchor-is-valid`                                | none      | adopt             |                                                                                                                                      |
| `a11y/click-events-have-key-events`                   | dozens    | reject            | Each needs a keyboard pattern per widget, a design the vueOptions comment defers                                                     |
| `a11y/heading-levels`                                 | none      | adopt             |                                                                                                                                      |
| `a11y/img-alt`                                        | none      | reject            | Fires on the same `<img>` as `a11y/alt-text`, which stays named, so one missing alt is reported once per rule                        |
| `a11y/landmark-roles`                                 | none      | adopt             |                                                                                                                                      |
| `a11y/media-has-caption`                              | a few     | reject            | Authored media has no caption track, a design the vueOptions comment defers                                                          |
| `a11y/mouse-events-have-key-events`                   | a few     | reject            | Hover reveals must also reveal on focus, a design the vueOptions comment defers                                                      |
| `a11y/no-autofocus`                                   | a few     | adopt after a fix | Remove the autofocus attribute and focus through a ref where one is needed                                                           |
| `a11y/no-i-for-icon`                                  | none      | adopt             |                                                                                                                                      |
| `a11y/no-refer-to-non-existent-id`                    | none      | adopt             |                                                                                                                                      |
| `a11y/no-static-element-interactions`                 | dozens    | reject            | Each needs a keyboard pattern per widget, a design the vueOptions comment defers                                                     |
| `a11y/placeholder-label-option`                       | none      | adopt             |                                                                                                                                      |
| `a11y/role-img-has-name`                              | a few     | adopt after a fix | Give each image role an accessible name                                                                                              |
| `a11y/use-list`                                       | none      | adopt             |                                                                                                                                      |
| `css/no-display-none`                                 | a few     | reject            | Each display: none overrides a cascade the rule cannot read                                                                          |
| `css/no-hardcoded-values`                             | hundreds  | reject            | 358 literals each need a design-token decision, a theme change beyond a rollout                                                      |
| `css/no-id-selectors`                                 | none      | adopt             |                                                                                                                                      |
| `css/no-important`                                    | a few     | reject            | Each !important overrides a cascade the rule cannot read                                                                             |
| `css/no-utility-classes`                              | a few     | adopt after a fix | Rename each utility-named class in a component block, or move it to the global styles                                                |
| `css/no-v-bind-performance`                           | hundreds  | reject            | v-bind() in a style block is the convention (styling css-custom-properties page)                                                     |
| `css/prefer-logical-properties`                       | hundreds  | reject            | No convention asks for logical properties and the app is left-to-right only; the rewrite changes every stylesheet for no reader      |
| `css/prefer-nested-selectors`                         | hundreds  | reject            | The styling skill makes nesting optional ('may nest'), and the blocks are plain CSS                                                  |
| `css/prefer-slotted`                                  | none      | adopt             |                                                                                                                                      |
| `css/require-font-display`                            | a few     | adopt after a fix | Declare font-display on each font face                                                                                               |
| `ecosystem/nuxt-prefer-nuxt-link`                     | none      | adopt             |                                                                                                                                      |
| `ecosystem/pinia-prefer-store-to-refs`                | hundreds  | reject            | Which destructured member loses reactivity is a fact about its type (pinia skill); a destructured action is correct                  |
| `ecosystem/router-link-require-to`                    | none      | adopt             |                                                                                                                                      |
| `ecosystem/tailwind-enforce-canonical-classes`        | none      | reject            | UnoCSS, not Tailwind (ui-library skill): the rule reads a Tailwind configuration                                                     |
| `ecosystem/tailwind-enforce-consistent-class-order`   | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/tailwind-enforce-consistent-line-wrapping` | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/tailwind-no-conflicting-classes`           | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/tailwind-no-deprecated-classes`            | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/tailwind-no-duplicate-classes`             | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/tailwind-no-unknown-classes`               | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/tailwind-no-unnecessary-whitespace`        | none      | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                              |
| `ecosystem/void-link-require-href`                    | none      | adopt             |                                                                                                                                      |
| `ecosystem/void-link-valid-method`                    | none      | adopt             |                                                                                                                                      |
| `ecosystem/vue-i18n-no-missing-key`                   | none      | reject            | No translation layer exists, so no key can be missing                                                                                |
| `ecosystem/vue-router-prefer-named-link`              | none      | adopt             |                                                                                                                                      |
| `ecosystem/vue-router-prefer-named-push`              | none      | adopt             |                                                                                                                                      |
| `ecosystem/vue-test-utils-no-html-snapshot`           | none      | adopt             |                                                                                                                                      |
| `html/deprecated-attr`                                | none      | adopt             |                                                                                                                                      |
| `html/deprecated-element`                             | none      | adopt             |                                                                                                                                      |
| `html/id-duplication`                                 | none      | adopt             |                                                                                                                                      |
| `html/no-consecutive-br`                              | none      | adopt             |                                                                                                                                      |
| `html/no-dupe-style-properties`                       | none      | adopt             |                                                                                                                                      |
| `html/no-duplicate-class`                             | none      | adopt             |                                                                                                                                      |
| `html/no-duplicate-dt`                                | none      | adopt             |                                                                                                                                      |
| `html/no-empty-palpable-content`                      | a few     | adopt after a fix | Add content or an aria-label to each empty element                                                                                   |
| `html/require-datetime`                               | none      | adopt             |                                                                                                                                      |
| `max-lines`                                           | dozens    | reject            | The repo sizes files by responsibility (file-organization skill), not by line count                                                  |
| `musea/no-empty-variant`                              | none      | reject            | Musea is vize's component gallery, which the repository does not run                                                                 |
| `musea/prefer-design-tokens`                          | none      | reject            | Musea is vize's component gallery, which the repository does not run                                                                 |
| `musea/require-component`                             | none      | reject            | Musea is vize's component gallery, which the repository does not run                                                                 |
| `musea/require-title`                                 | none      | reject            | Musea is vize's component gallery, which the repository does not run                                                                 |
| `musea/unique-variant-names`                          | none      | reject            | Musea is vize's component gallery, which the repository does not run                                                                 |
| `musea/valid-variant`                                 | none      | reject            | Musea is vize's component gallery, which the repository does not run                                                                 |
| `nuxt/no-nuxt-config-test-key`                        | none      | adopt             |                                                                                                                                      |
| `nuxt/no-page-meta-runtime-values`                    | none      | adopt             |                                                                                                                                      |
| `nuxt/nuxt-config-keys-order`                         | none      | adopt             |                                                                                                                                      |
| `nuxt/prefer-import-meta`                             | none      | adopt             |                                                                                                                                      |
| `petite-vue/no-unsupported-directive`                 | none      | reject            | The app is Vue 3, not petite-vue                                                                                                     |
| `petite-vue/valid-v-effect`                           | none      | reject            | The app is Vue 3, not petite-vue                                                                                                     |
| `petite-vue/valid-v-scope`                            | none      | reject            | The app is Vue 3, not petite-vue                                                                                                     |
| `script/component-options-name-casing`                | none      | adopt             |                                                                                                                                      |
| `script/consistent-props-emits-key-quotes`            | dozens    | reject            | vize fmt removes the quotes this rule adds, so the rule and the formatter undo each other                                            |
| `script/custom-event-name-casing`                     | dozens    | adopt after a fix | Rename each custom event to camelCase segments, keeping its scope colon                                                              |
| `script/define-emits-declaration`                     | none      | adopt             |                                                                                                                                      |
| `script/define-props-declaration`                     | none      | adopt             |                                                                                                                                      |
| `script/define-props-destructuring`                   | hundreds  | reject            | Template-only props stay unbound (vue props page); the assigned binding is held by the props selector ban                            |
| `script/no-arrow-functions-in-watch`                  | none      | adopt             |                                                                                                                                      |
| `script/no-async-in-computed`                         | none      | adopt             |                                                                                                                                      |
| `script/no-boolean-default`                           | a few     | adopt after a fix | Drop each default on a Boolean prop, which Vue already makes false                                                                   |
| `script/no-computed-properties-in-data`               | none      | adopt             |                                                                                                                                      |
| `script/no-deep-destructure-in-props`                 | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-data-object-declaration`        | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-delete-set`                     | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-destroyed-lifecycle`            | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-events-api`                     | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-model-definition`               | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-props-default-this`             | none      | adopt             |                                                                                                                                      |
| `script/no-deprecated-vue-config-keycodes`            | none      | adopt             |                                                                                                                                      |
| `script/no-dupe-keys`                                 | a few     | adopt after a fix | Remove the duplicate key: a real bug                                                                                                 |
| `script/no-duplicate-attr-inheritance`                | none      | adopt             |                                                                                                                                      |
| `script/no-export-in-script-setup`                    | none      | adopt             |                                                                                                                                      |
| `script/no-expose-after-await`                        | none      | adopt             |                                                                                                                                      |
| `script/no-get-current-instance`                      | none      | adopt             |                                                                                                                                      |
| `script/no-import-compiler-macros`                    | none      | adopt             |                                                                                                                                      |
| `script/no-internal-imports`                          | none      | adopt             |                                                                                                                                      |
| `script/no-lifecycle-after-await`                     | none      | adopt             |                                                                                                                                      |
| `script/no-multiple-slot-args`                        | none      | adopt             |                                                                                                                                      |
| `script/no-next-tick`                                 | a few     | reject            | Each nextTick waits on DOM timing, such as focus after a render; a watch would change when that runs                                 |
| `script/no-options-api`                               | none      | adopt             |                                                                                                                                      |
| `script/no-potential-component-option-typo`           | none      | adopt             |                                                                                                                                      |
| `script/no-reactive-destructure`                      | none      | adopt             |                                                                                                                                      |
| `script/no-required-prop-with-default`                | a few     | adopt after a fix | Drop the default from each required prop, or make the prop optional                                                                  |
| `script/no-reserved-identifiers`                      | none      | adopt             |                                                                                                                                      |
| `script/no-reserved-keys`                             | none      | adopt             |                                                                                                                                      |
| `script/no-reserved-props`                            | none      | adopt             |                                                                                                                                      |
| `script/no-restricted-globals`                        | none      | adopt             |                                                                                                                                      |
| `script/no-restricted-members`                        | none      | adopt             |                                                                                                                                      |
| `script/no-side-effects-in-computed-properties`       | none      | adopt             |                                                                                                                                      |
| `script/no-template-ref-outside-instance`             | none      | adopt             |                                                                                                                                      |
| `script/no-top-level-ref-in-script`                   | none      | adopt             |                                                                                                                                      |
| `script/no-unstable-nested-components`                | none      | adopt             |                                                                                                                                      |
| `script/no-unused-emit-declarations`                  | none      | adopt             |                                                                                                                                      |
| `script/no-watch-after-await`                         | none      | adopt             |                                                                                                                                      |
| `script/no-with-defaults`                             | dozens    | reject            | The 9 SchemaForm sites rely on absent Boolean props staying undefined (unsetRendererState), which a destructure default would change |
| `script/prefer-computed`                              | none      | adopt             |                                                                                                                                      |
| `script/prefer-define-emits-binding`                  | a few     | adopt after a fix | Autofix: bind defineEmits to its const                                                                                               |
| `script/prefer-define-options`                        | none      | adopt             |                                                                                                                                      |
| `script/prefer-import-from-vue`                       | none      | reject            | Nuxt auto-imports Vue's primitives, and explicit imports of them are banned                                                          |
| `script/prefer-ref-over-reactive`                     | a few     | reject            | About 45 .value sites, and the Hud and Stick gesture code they touch has no test                                                     |
| `script/prefer-use-attrs`                             | none      | adopt             |                                                                                                                                      |
| `script/prefer-use-id`                                | none      | adopt             |                                                                                                                                      |
| `script/prefer-use-slots`                             | none      | adopt             |                                                                                                                                      |
| `script/prefer-use-template-ref`                      | none      | adopt             |                                                                                                                                      |
| `script/require-default-prop`                         | hundreds  | reject            | 333 props each need a default sentinel per type, a design beyond a rollout                                                           |
| `script/require-define-component`                     | none      | reject            | defineComponent is banned in favour of script setup (restrictedComponentApi list)                                                    |
| `script/require-explicit-slots`                       | a few     | adopt after a fix | Declare each slot with defineSlots                                                                                                   |
| `script/require-function-return-type`                 | thousands | reject            | The repository infers return types: oxlint's explicit-function-return-type is off in oxlint.config.ts                                |
| `script/require-prop-type-constructor`                | none      | adopt             |                                                                                                                                      |
| `script/require-prop-types`                           | none      | adopt             |                                                                                                                                      |
| `script/require-render-return`                        | none      | adopt             |                                                                                                                                      |
| `script/require-slots-as-functions`                   | none      | adopt             |                                                                                                                                      |
| `script/require-symbol-provide`                       | none      | adopt             |                                                                                                                                      |
| `script/require-typed-object-prop`                    | none      | adopt             |                                                                                                                                      |
| `script/require-typed-ref`                            | none      | adopt             |                                                                                                                                      |
| `script/return-in-computed-property`                  | none      | adopt             |                                                                                                                                      |
| `script/return-in-emits-validator`                    | none      | adopt             |                                                                                                                                      |
| `script/valid-define-emits`                           | none      | adopt             |                                                                                                                                      |
| `script/valid-define-options`                         | none      | adopt             |                                                                                                                                      |
| `script/valid-define-props`                           | none      | adopt             |                                                                                                                                      |
| `script/valid-next-tick`                              | none      | adopt             |                                                                                                                                      |
| `ssr/no-browser-globals-in-ssr`                       | a few     | reject            | The session's input is created and read during setup, so onMounted or ClientOnly would move it out of setup                          |
| `ssr/no-hydration-mismatch`                           | a few     | reject            | Each flagged Date or Math.random sits in a click-only inline handler, which never runs during render                                 |
| `vapor/no-inline-template`                            | none      | adopt             |                                                                                                                                      |
| `vapor/no-vue-lifecycle-events`                       | none      | adopt             |                                                                                                                                      |
| `vapor/prefer-static-class`                           | dozens    | adopt after a fix | Autofix: move each static class into the class attribute                                                                             |
| `vapor/require-vapor-attribute`                       | none      | adopt             |                                                                                                                                      |
| `vue/a11y-img-alt`                                    | none      | reject            | Fires on the same `<img>` as `a11y/alt-text`, which stays named, so one missing alt is reported once per rule                        |
| `vue/block-lang`                                      | thousands | adopt after a fix | Options only: script lang ts, template and style no lang (vueOptions ruleOptions), no edits                                          |
| `vue/camelcase`                                       | none      | adopt             |                                                                                                                                      |
| `vue/component-definition-name-casing`                | none      | adopt             |                                                                                                                                      |
| `vue/component-file-name-casing`                      | none      | adopt             |                                                                                                                                      |
| `vue/dot-notation`                                    | none      | adopt             |                                                                                                                                      |
| `vue/eqeqeq`                                          | none      | adopt             |                                                                                                                                      |
| `vue/html-button-has-type`                            | a few     | adopt after a fix | Give each button an explicit type                                                                                                    |
| `vue/html-quotes`                                     | none      | adopt             |                                                                                                                                      |
| `vue/html-self-closing`                               | dozens    | adopt after a fix | Autofix: self-close the empty elements                                                                                               |
| `vue/match-component-file-name`                       | none      | reject            | Index.vue names its folder, so the file name is not the component name                                                               |
| `vue/max-lines-per-block`                             | none      | adopt             |                                                                                                                                      |
| `vue/max-props`                                       | none      | adopt             |                                                                                                                                      |
| `vue/max-template-complexity`                         | dozens    | reject            | 43 over-complex templates, each a component split rather than a rule fix                                                             |
| `vue/max-template-depth`                              | none      | adopt             |                                                                                                                                      |
| `vue/multi-word-component-names`                      | hundreds  | reject            | A component is named by its folder path; Index.vue names its folder (component-naming page)                                          |
| `vue/mustache-interpolation-spacing`                  | none      | adopt             |                                                                                                                                      |
| `vue/next-tick-style`                                 | none      | adopt             |                                                                                                                                      |
| `vue/no-array-index-key`                              | dozens    | reject            | 81 keys each need a stable identifier for their own row, which the list does not carry                                               |
| `vue/no-bare-strings-in-template`                     | hundreds  | reject            | No translation layer exists; the fix needs one, which no spec decides                                                                |
| `vue/no-boolean-attr-value`                           | none      | adopt             |                                                                                                                                      |
| `vue/no-console`                                      | a few     | adopt after a fix | Send each console call to the logging sink the error-handling skill names                                                            |
| `vue/no-constant-condition`                           | none      | adopt             |                                                                                                                                      |
| `vue/no-content-outside-block`                        | none      | adopt             |                                                                                                                                      |
| `vue/no-custom-modifiers-on-v-model`                  | none      | adopt             |                                                                                                                                      |
| `vue/no-define-model-default`                         | hundreds  | reject            | A defineModel default is the value a model takes when the parent binds nothing                                                       |
| `vue/no-empty-component-block`                        | dozens    | reject            | Known rejection: Vue needs the empty template block, which a test pins                                                               |
| `vue/no-empty-pattern`                                | none      | adopt             |                                                                                                                                      |
| `vue/no-implicit-coercion`                            | none      | adopt             |                                                                                                                                      |
| `vue/no-inline-style`                                 | none      | adopt             |                                                                                                                                      |
| `vue/no-invalid-html-attribute`                       | none      | adopt             |                                                                                                                                      |
| `vue/no-irregular-whitespace`                         | none      | adopt             |                                                                                                                                      |
| `vue/no-literals-in-template`                         | hundreds  | reject            | 238 literals each need a constant named for its meaning                                                                              |
| `vue/no-loss-of-precision`                            | none      | adopt             |                                                                                                                                      |
| `vue/no-multi-spaces`                                 | none      | adopt             |                                                                                                                                      |
| `vue/no-multiple-objects-in-class`                    | none      | adopt             |                                                                                                                                      |
| `vue/no-negated-condition`                            | a few     | adopt after a fix | Swap the branches of each negated condition                                                                                          |
| `vue/no-negated-v-if-condition`                       | dozens    | adopt after a fix | Flip each negated v-if and swap its branches                                                                                         |
| `vue/no-non-component-keep-alive-child`               | none      | adopt             |                                                                                                                                      |
| `vue/no-preprocessor-lang`                            | none      | adopt             |                                                                                                                                      |
| `vue/no-props-shadow`                                 | a few     | adopt after a fix | Rename the local that shadows a prop                                                                                                 |
| `vue/no-ref-object-reactivity-loss`                   | dozens    | reject            | Each ref copies a value once at setup on purpose, so reading it live would change the behaviour                                      |
| `vue/no-reserved-component-names`                     | none      | adopt             |                                                                                                                                      |
| `vue/no-restricted-block`                             | none      | reject            | Reports nothing without a list of blocks; the repository keeps no such list                                                          |
| `vue/no-restricted-call-after-await`                  | none      | reject            | Reports nothing without a list of calls; the repository keeps no such list                                                           |
| `vue/no-restricted-class`                             | none      | reject            | Reports nothing without a list of classes; the repository keeps no such list                                                         |
| `vue/no-restricted-component-names`                   | none      | reject            | Reports nothing without a list of names; the repository keeps no such list                                                           |
| `vue/no-restricted-component-options`                 | none      | reject            | Reports nothing without a list of options; the repository keeps no such list                                                         |
| `vue/no-restricted-custom-event`                      | none      | reject            | Reports nothing without a list of events; the repository keeps no such list                                                          |
| `vue/no-restricted-props`                             | none      | reject            | Reports nothing without a list of props; the repository keeps no such list                                                           |
| `vue/no-restricted-static-attribute`                  | none      | reject            | Reports nothing without a list of attributes; the repository keeps no such list                                                      |
| `vue/no-restricted-v-bind`                            | none      | reject            | Reports nothing without a list of bindings; the repository keeps no such list                                                        |
| `vue/no-restricted-v-on`                              | none      | reject            | Reports nothing without a list of events; the repository keeps no such list                                                          |
| `vue/no-root-v-if`                                    | hundreds  | reject            | A component may render nothing; the wrapper the rule asks for changes the DOM of every such component                                |
| `vue/no-script-non-standard-lang`                     | none      | adopt             |                                                                                                                                      |
| `vue/no-setup-props-reactivity-loss`                  | hundreds  | reject            | 337 destructured props each need a per-site decision: read once on purpose, or a value the component owns                            |
| `vue/no-shadow-native-events`                         | hundreds  | reject            | An emit name is the component's own API; a native click it emits is the one callers bind                                             |
| `vue/no-sparse-arrays`                                | none      | adopt             |                                                                                                                                      |
| `vue/no-src-attribute`                                | hundreds  | reject            | genshin-interface shares one stylesheet through src; a script import is unscoped and changes what its selectors match                |
| `vue/no-static-inline-styles`                         | a few     | adopt after a fix | Move each static inline style into the attributify utilities or the block                                                            |
| `vue/no-template-lang`                                | none      | adopt             |                                                                                                                                      |
| `vue/no-template-target-blank`                        | none      | adopt             |                                                                                                                                      |
| `vue/no-this-in-before-route-enter`                   | none      | adopt             |                                                                                                                                      |
| `vue/no-undefined-refs`                               | none      | adopt             |                                                                                                                                      |
| `vue/no-unsafe-url`                                   | none      | adopt             |                                                                                                                                      |
| `vue/no-unsandboxed-iframe`                           | none      | adopt             |                                                                                                                                      |
| `vue/no-unsupported-features`                         | none      | adopt             |                                                                                                                                      |
| `vue/no-unused-properties`                            | dozens    | reject            | Removing a prop lets its value fall through as a DOM attribute                                                                       |
| `vue/no-unused-refs`                                  | a few     | adopt after a fix | Remove each template ref nothing reads                                                                                               |
| `vue/no-unused-script-vars`                           | dozens    | reject            | Misreads the @vuetify/v0 namespace components, and duplicates vue/no-unused-setup-bindings, which is named                           |
| `vue/no-unused-setup-bindings`                        | none      | adopt             |                                                                                                                                      |
| `vue/no-unused-vars`                                  | a few     | adopt after a fix | Remove the unused binding                                                                                                            |
| `vue/no-use-v-else-with-v-for`                        | none      | adopt             |                                                                                                                                      |
| `vue/no-useless-concat`                               | none      | adopt             |                                                                                                                                      |
| `vue/no-useless-mustaches`                            | none      | adopt             |                                                                                                                                      |
| `vue/no-useless-v-bind`                               | a few     | adopt after a fix | Replace each static bind with a plain attribute                                                                                      |
| `vue/no-v-for-template-key`                           | dozens    | reject            | Each template has several children and takes no key, so a key needs a wrapper that changes layout or ARIA                            |
| `vue/no-v-html`                                       | dozens    | reject            | Some sources are not sanitizer outputs, so each is a security change rather than a lint fix                                          |
| `vue/no-v-text`                                       | none      | adopt             |                                                                                                                                      |
| `vue/no-v-text-v-html-on-component`                   | none      | adopt             |                                                                                                                                      |
| `vue/object-shorthand`                                | none      | adopt             |                                                                                                                                      |
| `vue/permitted-contents`                              | none      | adopt             |                                                                                                                                      |
| `vue/prefer-const`                                    | none      | adopt             |                                                                                                                                      |
| `vue/prefer-prop-type-boolean-first`                  | none      | adopt             |                                                                                                                                      |
| `vue/prefer-props-shorthand`                          | none      | adopt             |                                                                                                                                      |
| `vue/prefer-pug-lang`                                 | none      | adopt             |                                                                                                                                      |
| `vue/prefer-single-event-payload`                     | dozens    | reject            | 94 emits and their callers change together                                                                                           |
| `vue/prefer-template`                                 | none      | adopt             |                                                                                                                                      |
| `vue/prefer-true-attribute-shorthand`                 | none      | adopt             |                                                                                                                                      |
| `vue/prefer-v-model`                                  | a few     | adopt after a fix | Bind each two-way prop with v-model                                                                                                  |
| `vue/prop-name-casing`                                | none      | adopt             |                                                                                                                                      |
| `vue/quote-props`                                     | none      | adopt             |                                                                                                                                      |
| `vue/require-component-registration`                  | thousands | reject            | Nuxt registers every component under app/components by its path                                                                      |
| `vue/require-default-export`                          | none      | adopt             |                                                                                                                                      |
| `vue/require-expose`                                  | none      | adopt             |                                                                                                                                      |
| `vue/require-macro-variable-name`                     | a few     | adopt after a fix | Name each defineModel binding for its prop                                                                                           |
| `vue/require-prop-comment`                            | thousands | reject            | Comments explain exceptional behaviour only (the formatting skill); a comment per prop restates its type                             |
| `vue/require-scoped-style`                            | none      | adopt             |                                                                                                                                      |
| `vue/scoped-event-names`                              | a few     | adopt after a fix | Name each event with its scope, as update:modelValue does                                                                            |
| `vue/single-style-block`                              | hundreds  | reject            | A component splits styles by source, a shared src sheet beside its scoped block; merging forfeits the shared file                    |
| `vue/slot-name-casing`                                | dozens    | adopt after a fix | Rename each slot outlet to the casing the rule names                                                                                 |
| `vue/sort-keys`                                       | a few     | adopt after a fix | Alphabetise the object keys the sorting rule reads                                                                                   |
| `vue/use-unique-element-ids`                          | none      | adopt             |                                                                                                                                      |
| `vue/v-if-else-key`                                   | dozens    | reject            | A key changes whether a branch remounts, so each of the 72 sites needs its own reason                                                |
| `vue/v-on-handler-style`                              | thousands | reject            | Single-use handlers are inlined (vue inline-handlers page); allowing both styles leaves nothing to report                            |
| `vue/valid-model-definition`                          | none      | adopt             |                                                                                                                                      |
| `vue/valid-template-root`                             | dozens    | reject            | Known rejection: Vue needs the empty template block, which a test pins                                                               |
| `vue/warn-custom-block`                               | none      | adopt             |                                                                                                                                      |
| `vue/warn-custom-directive`                           | none      | adopt             |                                                                                                                                      |

## Notes

- The rules the list already names are outside the table. After this change the command above lists only the rows that are
  not adopted, which is the fix and reject rows of the table.
- `vue/v-bind-style` is named by the list with its shorthand option, and HEAD holds sites that break it. Those sites are the
  first rollout, since the lint is red on them until they are fixed.
- A reject row is final until a convention changes. The probe lists the rule again on every release, and its row keeps the
  same reason unless the convention it cites has changed.

## Sources

The rule registry comes from the installed vize package, through `pnpm exec vize explain --list`, and each rule's page
from `pnpm exec vize explain <code>`. No outside decision is taken on this page beyond that package.

## Key files

| File                                                   | Role                                                                                           |
| :----------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| `vite/vueOptions.ts`                                   | Vize's rule list, which the adopt rows are named in and the fix rows are named in as they land |
| `vite/checkTasks.ts`                                   | The `lint:vue` task that runs vize over every component                                        |
| `openspec/specs/architecture/lint-toolchain/design.md` | The vize pass and its decisions, which this list is a part of                                  |
