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

Every row is a rule the list does not name, so the table is the probe's whole output at the time it was taken. Hit counts
are as that run read them. An **adopt** row is named in `vite/vueOptions.ts` by this change. An **adopt after a fix** row
is named once its fix lands, in the rollout the tasks give. A **reject** row stays out, and its reason is the whole record.

Known rejections, not to be re-proposed: `vue/valid-template-root` and `vue/no-empty-component-block`. Vue needs the empty
template block, which a test pins.

## The probe table

| Rule                                                  | Hits | Decision          | Fix, or reason for rejection                                                                                                    |
| :---------------------------------------------------- | ---: | :---------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `a11y/anchor-is-valid`                                |    0 | adopt             |                                                                                                                                 |
| `a11y/click-events-have-key-events`                   |   12 | reject            | Each needs a keyboard pattern per widget, a design the vueOptions comment defers                                                |
| `a11y/heading-levels`                                 |    0 | adopt             |                                                                                                                                 |
| `a11y/img-alt`                                        |    0 | adopt             |                                                                                                                                 |
| `a11y/landmark-roles`                                 |    0 | adopt             |                                                                                                                                 |
| `a11y/media-has-caption`                              |    4 | reject            | Authored media has no caption track, a design the vueOptions comment defers                                                     |
| `a11y/mouse-events-have-key-events`                   |    6 | reject            | Hover reveals must also reveal on focus, a design the vueOptions comment defers                                                 |
| `a11y/no-autofocus`                                   |    1 | adopt after a fix | Remove the autofocus attribute and focus through a ref where one is needed                                                      |
| `a11y/no-i-for-icon`                                  |    0 | adopt             |                                                                                                                                 |
| `a11y/no-refer-to-non-existent-id`                    |    0 | adopt             |                                                                                                                                 |
| `a11y/no-static-element-interactions`                 |   26 | reject            | Each needs a keyboard pattern per widget, a design the vueOptions comment defers                                                |
| `a11y/placeholder-label-option`                       |    0 | adopt             |                                                                                                                                 |
| `a11y/role-img-has-name`                              |    1 | adopt after a fix | Give each image role an accessible name                                                                                         |
| `a11y/use-list`                                       |    0 | adopt             |                                                                                                                                 |
| `css/no-display-none`                                 |    3 | adopt after a fix | Use the hidden state each display none stands for                                                                               |
| `css/no-hardcoded-values`                             |  358 | adopt after a fix | Name each literal value a token, or keep it with a reason where the token scale has none                                        |
| `css/no-id-selectors`                                 |    0 | adopt             |                                                                                                                                 |
| `css/no-important`                                    |    3 | adopt after a fix | Remove each !important, or name its reason beside it                                                                            |
| `css/no-utility-classes`                              |    9 | adopt after a fix | Rename each utility-named class in a component block, or move it to the global styles                                           |
| `css/no-v-bind-performance`                           |  284 | reject            | v-bind() in a style block is the convention (styling css-custom-properties page)                                                |
| `css/prefer-logical-properties`                       |  808 | reject            | No convention asks for logical properties and the app is left-to-right only; the rewrite changes every stylesheet for no reader |
| `css/prefer-nested-selectors`                         |  245 | reject            | The styling skill makes nesting optional ('may nest'), and the blocks are plain CSS                                             |
| `css/prefer-slotted`                                  |    0 | adopt             |                                                                                                                                 |
| `css/require-font-display`                            |    1 | adopt after a fix | Declare font-display on each font face                                                                                          |
| `ecosystem/nuxt-prefer-nuxt-link`                     |    0 | adopt             |                                                                                                                                 |
| `ecosystem/pinia-prefer-store-to-refs`                |  384 | reject            | Which destructured member loses reactivity is a fact about its type (pinia skill); a destructured action is correct             |
| `ecosystem/router-link-require-to`                    |    0 | adopt             |                                                                                                                                 |
| `ecosystem/tailwind-enforce-canonical-classes`        |    0 | reject            | UnoCSS, not Tailwind (ui-library skill): the rule reads a Tailwind configuration                                                |
| `ecosystem/tailwind-enforce-consistent-class-order`   |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/tailwind-enforce-consistent-line-wrapping` |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/tailwind-no-conflicting-classes`           |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/tailwind-no-deprecated-classes`            |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/tailwind-no-duplicate-classes`             |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/tailwind-no-unknown-classes`               |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/tailwind-no-unnecessary-whitespace`        |    0 | reject            | UnoCSS, not Tailwind (ui-library skill)                                                                                         |
| `ecosystem/void-link-require-href`                    |    0 | adopt             |                                                                                                                                 |
| `ecosystem/void-link-valid-method`                    |    0 | adopt             |                                                                                                                                 |
| `ecosystem/vue-i18n-no-missing-key`                   |    0 | reject            | No translation layer exists, so no key can be missing                                                                           |
| `ecosystem/vue-router-prefer-named-link`              |    0 | adopt             |                                                                                                                                 |
| `ecosystem/vue-router-prefer-named-push`              |    0 | adopt             |                                                                                                                                 |
| `ecosystem/vue-test-utils-no-html-snapshot`           |    0 | adopt             |                                                                                                                                 |
| `html/deprecated-attr`                                |    0 | adopt             |                                                                                                                                 |
| `html/deprecated-element`                             |    0 | adopt             |                                                                                                                                 |
| `html/id-duplication`                                 |    0 | adopt             |                                                                                                                                 |
| `html/no-consecutive-br`                              |    0 | adopt             |                                                                                                                                 |
| `html/no-dupe-style-properties`                       |    0 | adopt             |                                                                                                                                 |
| `html/no-duplicate-class`                             |    0 | adopt             |                                                                                                                                 |
| `html/no-duplicate-dt`                                |    0 | adopt             |                                                                                                                                 |
| `html/no-empty-palpable-content`                      |    2 | adopt after a fix | Add content or an aria-label to each empty element                                                                              |
| `html/require-datetime`                               |    0 | adopt             |                                                                                                                                 |
| `max-lines`                                           |   10 | reject            | The repo sizes files by responsibility (file-organization skill), not by line count                                             |
| `musea/no-empty-variant`                              |    0 | reject            | Musea is vize's component gallery, which the repository does not run                                                            |
| `musea/prefer-design-tokens`                          |    0 | reject            | Musea is vize's component gallery, which the repository does not run                                                            |
| `musea/require-component`                             |    0 | reject            | Musea is vize's component gallery, which the repository does not run                                                            |
| `musea/require-title`                                 |    0 | reject            | Musea is vize's component gallery, which the repository does not run                                                            |
| `musea/unique-variant-names`                          |    0 | reject            | Musea is vize's component gallery, which the repository does not run                                                            |
| `musea/valid-variant`                                 |    0 | reject            | Musea is vize's component gallery, which the repository does not run                                                            |
| `nuxt/no-nuxt-config-test-key`                        |    0 | adopt             |                                                                                                                                 |
| `nuxt/no-page-meta-runtime-values`                    |    0 | adopt             |                                                                                                                                 |
| `nuxt/nuxt-config-keys-order`                         |    0 | adopt             |                                                                                                                                 |
| `nuxt/prefer-import-meta`                             |    0 | adopt             |                                                                                                                                 |
| `petite-vue/no-unsupported-directive`                 |    0 | reject            | The app is Vue 3, not petite-vue                                                                                                |
| `petite-vue/valid-v-effect`                           |    0 | reject            | The app is Vue 3, not petite-vue                                                                                                |
| `petite-vue/valid-v-scope`                            |    0 | reject            | The app is Vue 3, not petite-vue                                                                                                |
| `script/component-options-name-casing`                |    0 | adopt             |                                                                                                                                 |
| `script/consistent-props-emits-key-quotes`            |   26 | adopt after a fix | Quote every key of the props and emits declarations the same way                                                                |
| `script/custom-event-name-casing`                     |   10 | adopt after a fix | Rename each custom event to camelCase segments, keeping its scope colon                                                         |
| `script/define-emits-declaration`                     |    0 | adopt             |                                                                                                                                 |
| `script/define-props-declaration`                     |    0 | adopt             |                                                                                                                                 |
| `script/define-props-destructuring`                   |  445 | reject            | Template-only props stay unbound (vue props page); the assigned binding is held by the props selector ban                       |
| `script/no-arrow-functions-in-watch`                  |    0 | adopt             |                                                                                                                                 |
| `script/no-async-in-computed`                         |    0 | adopt             |                                                                                                                                 |
| `script/no-boolean-default`                           |    9 | adopt after a fix | Drop each default on a Boolean prop, which Vue already makes false                                                              |
| `script/no-computed-properties-in-data`               |    0 | adopt             |                                                                                                                                 |
| `script/no-deep-destructure-in-props`                 |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-data-object-declaration`        |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-delete-set`                     |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-destroyed-lifecycle`            |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-events-api`                     |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-model-definition`               |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-props-default-this`             |    0 | adopt             |                                                                                                                                 |
| `script/no-deprecated-vue-config-keycodes`            |    0 | adopt             |                                                                                                                                 |
| `script/no-dupe-keys`                                 |    1 | adopt after a fix | Remove the duplicate key: a real bug                                                                                            |
| `script/no-duplicate-attr-inheritance`                |    0 | adopt             |                                                                                                                                 |
| `script/no-export-in-script-setup`                    |    0 | adopt             |                                                                                                                                 |
| `script/no-expose-after-await`                        |    0 | adopt             |                                                                                                                                 |
| `script/no-get-current-instance`                      |    0 | adopt             |                                                                                                                                 |
| `script/no-import-compiler-macros`                    |    0 | adopt             |                                                                                                                                 |
| `script/no-internal-imports`                          |    0 | adopt             |                                                                                                                                 |
| `script/no-lifecycle-after-await`                     |    0 | adopt             |                                                                                                                                 |
| `script/no-multiple-slot-args`                        |    0 | adopt             |                                                                                                                                 |
| `script/no-next-tick`                                 |    9 | adopt after a fix | Replace each nextTick with the watch or callback that runs after the update it waits for                                        |
| `script/no-options-api`                               |    0 | adopt             |                                                                                                                                 |
| `script/no-potential-component-option-typo`           |    0 | adopt             |                                                                                                                                 |
| `script/no-reactive-destructure`                      |    0 | adopt             |                                                                                                                                 |
| `script/no-required-prop-with-default`                |    1 | adopt after a fix | Drop the default from each required prop, or make the prop optional                                                             |
| `script/no-reserved-identifiers`                      |    0 | adopt             |                                                                                                                                 |
| `script/no-reserved-keys`                             |    0 | adopt             |                                                                                                                                 |
| `script/no-reserved-props`                            |    0 | adopt             |                                                                                                                                 |
| `script/no-restricted-globals`                        |    0 | adopt             |                                                                                                                                 |
| `script/no-restricted-members`                        |    0 | adopt             |                                                                                                                                 |
| `script/no-side-effects-in-computed-properties`       |    0 | adopt             |                                                                                                                                 |
| `script/no-template-ref-outside-instance`             |    0 | adopt             |                                                                                                                                 |
| `script/no-top-level-ref-in-script`                   |    0 | adopt             |                                                                                                                                 |
| `script/no-unstable-nested-components`                |    0 | adopt             |                                                                                                                                 |
| `script/no-unused-emit-declarations`                  |    0 | adopt             |                                                                                                                                 |
| `script/no-watch-after-await`                         |    0 | adopt             |                                                                                                                                 |
| `script/no-with-defaults`                             |   10 | adopt after a fix | Write each withDefaults default as a destructure default                                                                        |
| `script/prefer-computed`                              |    0 | adopt             |                                                                                                                                 |
| `script/prefer-define-emits-binding`                  |    6 | adopt after a fix | Autofix: bind defineEmits to its const                                                                                          |
| `script/prefer-define-options`                        |    0 | adopt             |                                                                                                                                 |
| `script/prefer-import-from-vue`                       |    0 | reject            | Nuxt auto-imports Vue's primitives, and explicit imports of them are banned                                                     |
| `script/prefer-ref-over-reactive`                     |    6 | adopt after a fix | Use ref for each reactive value the rule names                                                                                  |
| `script/prefer-use-attrs`                             |    0 | adopt             |                                                                                                                                 |
| `script/prefer-use-id`                                |    0 | adopt             |                                                                                                                                 |
| `script/prefer-use-slots`                             |    0 | adopt             |                                                                                                                                 |
| `script/prefer-use-template-ref`                      |    0 | adopt             |                                                                                                                                 |
| `script/require-default-prop`                         |  292 | adopt after a fix | Give each optional prop the sentinel the absent-values page names                                                               |
| `script/require-define-component`                     |    0 | reject            | defineComponent is banned in favour of script setup (restrictedComponentApi list)                                               |
| `script/require-explicit-slots`                       |    7 | adopt after a fix | Declare each slot with defineSlots                                                                                              |
| `script/require-function-return-type`                 | 3411 | reject            | The repository infers return types: oxlint's explicit-function-return-type is off in oxlint.config.ts                           |
| `script/require-prop-type-constructor`                |    0 | adopt             |                                                                                                                                 |
| `script/require-prop-types`                           |    0 | adopt             |                                                                                                                                 |
| `script/require-render-return`                        |    0 | adopt             |                                                                                                                                 |
| `script/require-slots-as-functions`                   |    0 | adopt             |                                                                                                                                 |
| `script/require-symbol-provide`                       |    0 | adopt             |                                                                                                                                 |
| `script/require-typed-object-prop`                    |    0 | adopt             |                                                                                                                                 |
| `script/require-typed-ref`                            |    0 | adopt             |                                                                                                                                 |
| `script/return-in-computed-property`                  |    0 | adopt             |                                                                                                                                 |
| `script/return-in-emits-validator`                    |    0 | adopt             |                                                                                                                                 |
| `script/valid-define-emits`                           |    0 | adopt             |                                                                                                                                 |
| `script/valid-define-options`                         |    0 | adopt             |                                                                                                                                 |
| `script/valid-define-props`                           |    0 | adopt             |                                                                                                                                 |
| `script/valid-next-tick`                              |    0 | adopt             |                                                                                                                                 |
| `ssr/no-browser-globals-in-ssr`                       |    2 | adopt after a fix | Move each browser-only read into onMounted or ClientOnly                                                                        |
| `ssr/no-hydration-mismatch`                           |    2 | adopt after a fix | Use useId for each unique id, or wrap a client-only value in ClientOnly                                                         |
| `vapor/no-inline-template`                            |    0 | adopt             |                                                                                                                                 |
| `vapor/no-vue-lifecycle-events`                       |    0 | adopt             |                                                                                                                                 |
| `vapor/prefer-static-class`                           |   15 | adopt after a fix | Autofix: move each static class into the class attribute                                                                        |
| `vapor/require-vapor-attribute`                       |    0 | adopt             |                                                                                                                                 |
| `vue/a11y-img-alt`                                    |    0 | adopt             |                                                                                                                                 |
| `vue/block-lang`                                      | 1391 | adopt after a fix | Options only: script lang ts, template and style no lang (vueOptions ruleOptions), no edits                                     |
| `vue/camelcase`                                       |    0 | adopt             |                                                                                                                                 |
| `vue/component-definition-name-casing`                |    0 | adopt             |                                                                                                                                 |
| `vue/component-file-name-casing`                      |    0 | adopt             |                                                                                                                                 |
| `vue/dot-notation`                                    |    0 | adopt             |                                                                                                                                 |
| `vue/eqeqeq`                                          |    0 | adopt             |                                                                                                                                 |
| `vue/html-button-has-type`                            |    3 | adopt after a fix | Give each button an explicit type                                                                                               |
| `vue/html-quotes`                                     |    0 | adopt             |                                                                                                                                 |
| `vue/html-self-closing`                               |   17 | adopt after a fix | Autofix: self-close the empty elements                                                                                          |
| `vue/match-component-file-name`                       |    0 | reject            | Index.vue names its folder, so the file name is not the component name                                                          |
| `vue/max-lines-per-block`                             |    0 | adopt             |                                                                                                                                 |
| `vue/max-props`                                       |    0 | adopt             |                                                                                                                                 |
| `vue/max-template-complexity`                         |   43 | adopt after a fix | Split each over-complex template along the splitting page of vue-component-patterns                                             |
| `vue/max-template-depth`                              |    0 | adopt             |                                                                                                                                 |
| `vue/multi-word-component-names`                      |  931 | reject            | A component is named by its folder path; Index.vue names its folder (component-naming page)                                     |
| `vue/mustache-interpolation-spacing`                  |    0 | adopt             |                                                                                                                                 |
| `vue/next-tick-style`                                 |    0 | adopt             |                                                                                                                                 |
| `vue/no-array-index-key`                              |   81 | adopt after a fix | Key each row by a stable identifier of its item; a static list keeps a directive naming why                                     |
| `vue/no-bare-strings-in-template`                     |  786 | reject            | No translation layer exists; the fix needs one, which no spec decides                                                           |
| `vue/no-boolean-attr-value`                           |    0 | adopt             |                                                                                                                                 |
| `vue/no-console`                                      |    2 | adopt after a fix | Send each console call to the logging sink the error-handling skill names                                                       |
| `vue/no-constant-condition`                           |    0 | adopt             |                                                                                                                                 |
| `vue/no-content-outside-block`                        |    0 | adopt             |                                                                                                                                 |
| `vue/no-custom-modifiers-on-v-model`                  |    0 | adopt             |                                                                                                                                 |
| `vue/no-define-model-default`                         |  105 | reject            | A defineModel default is the value a model takes when the parent binds nothing                                                  |
| `vue/no-empty-component-block`                        |   29 | reject            | Known rejection: Vue needs the empty template block, which a test pins                                                          |
| `vue/no-empty-pattern`                                |    0 | adopt             |                                                                                                                                 |
| `vue/no-implicit-coercion`                            |    0 | adopt             |                                                                                                                                 |
| `vue/no-inline-style`                                 |    0 | adopt             |                                                                                                                                 |
| `vue/no-invalid-html-attribute`                       |    0 | adopt             |                                                                                                                                 |
| `vue/no-irregular-whitespace`                         |    0 | adopt             |                                                                                                                                 |
| `vue/no-literals-in-template`                         |  238 | adopt after a fix | Move literal objects and functions in bindings to module-scope constants, as the props page binds them                          |
| `vue/no-loss-of-precision`                            |    0 | adopt             |                                                                                                                                 |
| `vue/no-multi-spaces`                                 |    0 | adopt             |                                                                                                                                 |
| `vue/no-multiple-objects-in-class`                    |    0 | adopt             |                                                                                                                                 |
| `vue/no-negated-condition`                            |    1 | adopt after a fix | Swap the branches of each negated condition                                                                                     |
| `vue/no-negated-v-if-condition`                       |   12 | adopt after a fix | Flip each negated v-if and swap its branches                                                                                    |
| `vue/no-non-component-keep-alive-child`               |    0 | adopt             |                                                                                                                                 |
| `vue/no-preprocessor-lang`                            |    0 | adopt             |                                                                                                                                 |
| `vue/no-props-shadow`                                 |    1 | adopt after a fix | Rename the local that shadows a prop                                                                                            |
| `vue/no-ref-object-reactivity-loss`                   |   11 | adopt after a fix | Read the ref's value where it is used, not from a destructured ref object                                                       |
| `vue/no-reserved-component-names`                     |    0 | adopt             |                                                                                                                                 |
| `vue/no-restricted-block`                             |    0 | reject            | Reports nothing without a list of blocks; the repository keeps no such list                                                     |
| `vue/no-restricted-call-after-await`                  |    0 | reject            | Reports nothing without a list of calls; the repository keeps no such list                                                      |
| `vue/no-restricted-class`                             |    0 | reject            | Reports nothing without a list of classes; the repository keeps no such list                                                    |
| `vue/no-restricted-component-names`                   |    0 | reject            | Reports nothing without a list of names; the repository keeps no such list                                                      |
| `vue/no-restricted-component-options`                 |    0 | reject            | Reports nothing without a list of options; the repository keeps no such list                                                    |
| `vue/no-restricted-custom-event`                      |    0 | reject            | Reports nothing without a list of events; the repository keeps no such list                                                     |
| `vue/no-restricted-props`                             |    0 | reject            | Reports nothing without a list of props; the repository keeps no such list                                                      |
| `vue/no-restricted-static-attribute`                  |    0 | reject            | Reports nothing without a list of attributes; the repository keeps no such list                                                 |
| `vue/no-restricted-v-bind`                            |    0 | reject            | Reports nothing without a list of bindings; the repository keeps no such list                                                   |
| `vue/no-restricted-v-on`                              |    0 | reject            | Reports nothing without a list of events; the repository keeps no such list                                                     |
| `vue/no-root-v-if`                                    |  106 | reject            | A component may render nothing; the wrapper the rule asks for changes the DOM of every such component                           |
| `vue/no-script-non-standard-lang`                     |    0 | adopt             |                                                                                                                                 |
| `vue/no-setup-props-reactivity-loss`                  |  336 | adopt after a fix | A computed where the value must follow the prop; a read meant once takes a directive whose reason says so                       |
| `vue/no-shadow-native-events`                         |  224 | reject            | An emit name is the component's own API; a native click it emits is the one callers bind                                        |
| `vue/no-sparse-arrays`                                |    0 | adopt             |                                                                                                                                 |
| `vue/no-src-attribute`                                |  109 | reject            | genshin-interface shares one stylesheet through src; a script import is unscoped and changes what its selectors match           |
| `vue/no-static-inline-styles`                         |    2 | adopt after a fix | Move each static inline style into the attributify utilities or the block                                                       |
| `vue/no-template-lang`                                |    0 | adopt             |                                                                                                                                 |
| `vue/no-template-target-blank`                        |    0 | adopt             |                                                                                                                                 |
| `vue/no-this-in-before-route-enter`                   |    0 | adopt             |                                                                                                                                 |
| `vue/no-undefined-refs`                               |    0 | adopt             |                                                                                                                                 |
| `vue/no-unsafe-url`                                   |    0 | adopt             |                                                                                                                                 |
| `vue/no-unsandboxed-iframe`                           |    0 | adopt             |                                                                                                                                 |
| `vue/no-unsupported-features`                         |    0 | adopt             |                                                                                                                                 |
| `vue/no-unused-properties`                            |   32 | adopt after a fix | Remove each prop no caller and no template reads, after checking the callers                                                    |
| `vue/no-unused-refs`                                  |    3 | adopt after a fix | Remove each template ref nothing reads                                                                                          |
| `vue/no-unused-script-vars`                           |   21 | adopt after a fix | Remove each script binding the template and script never read                                                                   |
| `vue/no-unused-setup-bindings`                        |    0 | adopt             |                                                                                                                                 |
| `vue/no-unused-vars`                                  |    1 | adopt after a fix | Remove the unused binding                                                                                                       |
| `vue/no-use-v-else-with-v-for`                        |    0 | adopt             |                                                                                                                                 |
| `vue/no-useless-concat`                               |    0 | adopt             |                                                                                                                                 |
| `vue/no-useless-mustaches`                            |    0 | adopt             |                                                                                                                                 |
| `vue/no-useless-v-bind`                               |    2 | adopt after a fix | Replace each static bind with a plain attribute                                                                                 |
| `vue/no-v-for-template-key`                           |   23 | adopt after a fix | Move the key onto the element each v-for template renders                                                                       |
| `vue/no-v-html`                                       |   17 | adopt after a fix | Each v-html is fed only by a sanitizer's output, its template directive naming that sanitizer (the security skill)              |
| `vue/no-v-text`                                       |    0 | adopt             |                                                                                                                                 |
| `vue/no-v-text-v-html-on-component`                   |    0 | adopt             |                                                                                                                                 |
| `vue/object-shorthand`                                |    0 | adopt             |                                                                                                                                 |
| `vue/permitted-contents`                              |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-const`                                    |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-prop-type-boolean-first`                  |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-props-shorthand`                          |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-pug-lang`                                 |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-single-event-payload`                     |   94 | adopt after a fix | Multi-argument emits become one payload object, changing each emit and its callers together                                     |
| `vue/prefer-template`                                 |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-true-attribute-shorthand`                 |    0 | adopt             |                                                                                                                                 |
| `vue/prefer-v-model`                                  |    4 | adopt after a fix | Bind each two-way prop with v-model                                                                                             |
| `vue/prop-name-casing`                                |    0 | adopt             |                                                                                                                                 |
| `vue/quote-props`                                     |    0 | adopt             |                                                                                                                                 |
| `vue/require-component-registration`                  | 2778 | reject            | Nuxt registers every component under app/components by its path                                                                 |
| `vue/require-default-export`                          |    0 | adopt             |                                                                                                                                 |
| `vue/require-expose`                                  |    0 | adopt             |                                                                                                                                 |
| `vue/require-macro-variable-name`                     |    4 | adopt after a fix | Name each defineModel binding for its prop                                                                                      |
| `vue/require-prop-comment`                            | 3213 | reject            | Comments explain exceptional behaviour only (the formatting skill); a comment per prop restates its type                        |
| `vue/require-scoped-style`                            |    0 | adopt             |                                                                                                                                 |
| `vue/scoped-event-names`                              |    7 | adopt after a fix | Name each event with its scope, as update:modelValue does                                                                       |
| `vue/single-style-block`                              |  100 | reject            | A component splits styles by source, a shared src sheet beside its scoped block; merging forfeits the shared file               |
| `vue/slot-name-casing`                                |   16 | adopt after a fix | Rename each slot outlet to the casing the rule names                                                                            |
| `vue/sort-keys`                                       |    4 | adopt after a fix | Alphabetise the object keys the sorting rule reads                                                                              |
| `vue/use-unique-element-ids`                          |    0 | adopt             |                                                                                                                                 |
| `vue/v-if-else-key`                                   |   72 | adopt after a fix | Give each repeated component in a v-if or v-else chain its own key                                                              |
| `vue/v-on-handler-style`                              | 1915 | reject            | Single-use handlers are inlined (vue inline-handlers page); allowing both styles leaves nothing to report                       |
| `vue/valid-model-definition`                          |    0 | adopt             |                                                                                                                                 |
| `vue/valid-template-root`                             |   29 | reject            | Known rejection: Vue needs the empty template block, which a test pins                                                          |
| `vue/warn-custom-block`                               |    0 | adopt             |                                                                                                                                 |
| `vue/warn-custom-directive`                           |    0 | adopt             |                                                                                                                                 |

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
