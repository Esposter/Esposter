# Vize lint on the all preset

The Vue template lint moves from the `incremental` preset to `all` in rollouts. Each rollout starts from one violation
list for its rule families, fixes or records every site, and adds its families to the `incremental` rules, so the lint
stays green at every step. The last step is the preset flip, which carries the off entries this page records.

## How it works

Vize lints each component's whole template and script with the rules `vite/vueOptions.ts` names. Under `incremental`
those are the rules the file lists; under `all` every rule in the registry is on unless an entry turns it off. A
rollout therefore never flips the preset. It adds a family's rules to the list once the family has no site left, and
the flip at the end turns on whatever is left with an entry for each rule that stays off.

```mermaid
flowchart TD
  LIST["one violation list for the rollout's families, collected before any edit"] --> CHOICE{"each rule decided"}
  CHOICE -->|ON| FIX["fix every site: auto-fix first, then by hand in batches"]
  CHOICE -->|OFF with a reason| RECORD["recorded in this page, carried as an off entry at the flip"]
  CHOICE -->|open| HOLD["stays off until its decision is recorded here"]
  FIX --> PROVE["vize lint clean for the families, with them added to the incremental rules"]
  PROVE --> MORE{"every rollout done?"}
  MORE -->|no| LIST
  MORE -->|yes| FLIP["preset all, one off entry per recorded rule, the last commit"]
  RECORD --> FLIP
  HOLD --> FLIP
```

The open entries block the flip. A rule decided later is fixed or recorded in its own rollout and then carried into
the flip, so the flip never waits on an unmade decision.

## Magnitudes

Finding counts move with routine work, so this page states each rule's magnitude rather than a count: one, tens,
hundreds or thousands. The exact list for any rollout is the output of `pnpm exec vize lint --preset all -f json` over
the component globs in `vite/checkTasks.ts`, read off at the time of the rollout.

## Decisions

Each rule the `all` preset enables is decided on or off. The stricter reading of a convention is taken unless it adds
weight or tokens, and then the lighter reading is taken and the rule is listed as open.

**The rules turned off because they do not fit the repository.** Each row names the convention or the framework the
rule contradicts. A rule off here stays off at the flip with an entry that carries this row's reason.

| Rule                                       | Reason                                                                                                                                                                                                                         |
| :----------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `script/require-function-return-type`      | The repository infers return types: `typescript/explicit-function-return-type` and `explicit-module-boundary-types` are off in `oxlint.config.ts`, and annotating every function adds weight with no check behind it.          |
| `script/define-props-destructuring`        | `vue` skill `references/props.md` leaves a prop only the template reads unbound. The rule's findings are that form, so the enforcer for the assigned object is a selector ban (`architecture-vize-props-destructure`) instead. |
| `vue/require-prop-comment`                 | Comments explain exceptional behaviour only (the `formatting` skill), and a comment on every prop would restate its type.                                                                                                      |
| `vue/require-component-registration`       | Nuxt registers every component under `apps/web/app/components` by its path, so the rule asks for a registration the framework does not use.                                                                                    |
| `vue/multi-word-component-names`           | A component is named by its folder path and file name, and `Index.vue` names its folder (`vue-component-patterns` `references/component-naming.md`). The rule reads the file's own word alone.                                 |
| `vue/v-on-handler-style`                   | `vue` skill `references/inline-handlers.md` inlines a handler bound to one element. The rule's default `method` style bans that, and allowing both styles leaves nothing to report.                                            |
| `vue/no-multiple-template-root`            | Vue 3 renders a fragment. Only pages, layouts and server components need one root, for Nuxt's transitions and server islands, and `vite/vueOptions.ts` already keeps the rule on for those paths.                              |
| `vue/no-define-model-default`              | A `defineModel` default is the value a model takes when the parent binds nothing, so removing it changes that value.                                                                                                           |
| `vue/no-src-attribute`                     | `genshin-interface` shares one stylesheet between components through `<style src>`. A script import of the same file is unscoped, which changes what its selectors match.                                                      |
| `vue/single-style-block`                   | A component splits its styles by source, a shared `src` sheet beside its own scoped block. Merging the blocks forfeits the shared file.                                                                                        |
| `css/no-v-bind-performance`                | `styling` skill `references/css-custom-properties.md` passes a token from script into a style block with `v-bind()`, which is the convention.                                                                                  |
| `ecosystem/pinia-prefer-store-to-refs`     | Which destructured member loses reactivity is a fact about its type (`pinia` skill). A destructured action is correct, and the rule reads only the syntax.                                                                     |
| `vue/no-bare-strings-in-template`          | The app has no translation layer: no `vue-i18n` is declared by any package. The rule's fix needs one, and no spec decides that.                                                                                                |
| `ecosystem/tailwind-*` (seven rules)       | The styling is UnoCSS (`ui-library` skill), and the Tailwind rules read a Tailwind configuration the repository does not have.                                                                                                 |
| `ecosystem/vue-i18n-no-missing-key`        | No translation layer exists (see the bare-strings row).                                                                                                                                                                        |
| `musea/*` (six rules)                      | Musea is vize's component gallery server, which the repository does not run.                                                                                                                                                   |
| `petite-vue/*` (three rules)               | The app is Vue 3, not petite-vue.                                                                                                                                                                                              |
| `vapor/require-vapor-attribute`            | The rule asks every component to declare Vapor mode, and no component in the repository does.                                                                                                                                  |
| `type/*` (46 rules, run by `--type-aware`) | They run only under `--type-aware`, which fails on this repository's checker: the vize backend rejects the `tsrs` package as mismatched (`type/corsa-runtime`). Stays off until vize accepts `tsrs`.                           |

**The rules left open.** Each stays off until the decision in its row is recorded here. The flip does not wait on them:
a rule decided later goes through its own rollout.

| Rule                                                                                                                                      | Decision needed                                                                                                                                                                                           |
| :---------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vue/no-setup-props-reactivity-loss` (hundreds)                                                                                           | Each site reads a prop once in setup. Decide whether a one-time read is the convention, which turns the rule off with that reason, or whether each site becomes a `computed`.                             |
| `vue/no-literals-in-template` (hundreds)                                                                                                  | Literal objects and functions in bindings. Decide whether `props.md`'s module-constant binding is the rule for literal objects.                                                                           |
| `vue/no-shadow-native-events` (hundreds)                                                                                                  | Emits named `click` or `select` shadow native events. Decide whether emit names stay the component's own API.                                                                                             |
| `vue/no-root-v-if` (hundreds)                                                                                                             | Components that render nothing when their root condition fails. Decide whether that is accepted or each gets a wrapper element.                                                                           |
| `vue/prefer-single-event-payload` (hundreds)                                                                                              | Multi-argument emits change each event's signature. Decide the emit shape before any rename.                                                                                                              |
| `css/no-hardcoded-values` (hundreds)                                                                                                      | Decide which literal values are tokens: a z-index scale and the colours are the candidates.                                                                                                               |
| `css/prefer-nested-selectors` (hundreds)                                                                                                  | The styling skill says nesting `may` be used. Decide whether nesting is required.                                                                                                                         |
| `css/prefer-logical-properties` (hundreds)                                                                                                | The styling skill is silent, and the app is left-to-right only. Decide whether logical properties are the convention.                                                                                     |
| `script/require-default-prop` (hundreds)                                                                                                  | Optional props with no default. Decide the absent value per prop.                                                                                                                                         |
| `max-lines` (tens)                                                                                                                        | Decide the line limit and whether the files over it split.                                                                                                                                                |
| `a11y/no-static-element-interactions`, `a11y/click-events-have-key-events`, `a11y/mouse-events-have-key-events`, `a11y/media-has-caption` | `vite/vueOptions.ts` already holds these off: each needs a keyboard pattern per widget, a focus reveal for hover, or a caption on authored media. Their decisions are the design work that comment names. |
| cross-file analysis (`--cross-file`, a flag, not part of the preset)                                                                      | The flag reports heuristic findings (an uncaught error, a browser API in an SSR context), in the hundreds for this repository. Decide whether the flag joins the lint.                                    |

**The stricter reading on the rules whose convention is clear.** The rules below have a convention the repository
already states, so they stay on and their sites are fixed. Where a rule's fix needs a choice of design (the splits of
an over-complex template, the sanitizer behind a `v-html`), the rollout names the design per site rather than an edit.

## Rollouts

Each rollout is a family, its sites fixed in coherent commits, and the family added to `vite/vueOptions.ts`'s rules.

| Rollout | Families                                                                                                                                                                                                                                                                                                                                                                                      | Magnitude         | Proof                                                                                                   |
| :------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------- | :------------------------------------------------------------------------------------------------------ |
| 1       | Auto-fixable: `vue/v-bind-style`, `vue/html-self-closing`, `vapor/prefer-static-class`, `script/prefer-define-emits-binding`, `vue/block-lang` (with its options, which name `lang="ts"` on `<script>`)                                                                                                                                                                                       | tens to thousands | `vize lint --fix` by family, one commit each; the families join the rules                               |
| 2a      | Template structure: `vue/valid-template-root`, `vue/no-v-for-template-key`, `vue/no-empty-component-block`, `vue/no-negated-v-if-condition`, `vue/no-negated-condition`, `vue/html-button-has-type`, `vue/no-useless-v-bind`, `vue/no-static-inline-styles`, `vue/no-unused-refs`, `vue/no-props-shadow`, `vue/no-unused-vars`, `vue/no-unused-properties`, `vue/no-console`                  | tens              | one violation list, sites fixed, then the family joins the rules                                        |
| 2b      | Script conventions: `script/no-dupe-keys`, `script/consistent-props-emits-key-quotes`, `script/custom-event-name-casing`, `script/require-explicit-slots`, `script/prefer-ref-over-reactive`, `script/no-with-defaults`, `script/no-boolean-default`, `vue/no-ref-object-reactivity-loss`, `vue/sort-keys`, `vue/prefer-v-model`, `vue/require-macro-variable-name`, `vue/scoped-event-names` | tens to hundreds  | as 2a                                                                                                   |
| 2c      | Styles: `css/no-important`, `css/no-display-none`, `css/require-font-display`, `css/no-utility-classes`                                                                                                                                                                                                                                                                                       | tens              | as 2a                                                                                                   |
| 2d      | Accessibility and SSR: `a11y/no-autofocus`, `a11y/role-img-has-name`, `html/no-empty-palpable-content`, `ssr/no-browser-globals-in-ssr`, `ssr/no-hydration-mismatch`                                                                                                                                                                                                                          | ones              | as 2a                                                                                                   |
| 3       | Keys: `vue/v-if-else-key`, `vue/no-array-index-key`. Each key is a stable identifier of the item, or the reason the list is static                                                                                                                                                                                                                                                            | tens              | as 2a                                                                                                   |
| 4       | Security: `vue/no-v-html`. Each `v-html` is fed only by a sanitizer's output, and its template directive names that sanitizer, as the `security` skill's HTML check requires                                                                                                                                                                                                                  | tens              | the directive reasons pass the template directive test                                                  |
| 5       | Template size: `vue/max-template-complexity`. Each over-complex template is split along `vue-component-patterns` `references/splitting-a-component.md`                                                                                                                                                                                                                                        | tens              | as 2a                                                                                                   |
| 6       | The flip: preset `all`, one off entry per decided rule, every open rule carried as an entry naming its decision, and the `vue/block-lang` options                                                                                                                                                                                                                                             | not a list        | `vize lint` with no finding, and `vize lint` with the off entries removed reports the recorded families |

The rules that zero sites trigger (most of the registry's `script/`, `vue/` and `a11y/` rules) need no rollout: they
join the list at the flip with no site to fix. Task 1.1 proves which of them `all` enables, since the preset's
membership is compiled into vize and not listed in its docs.

## Sources

The rule registry and each rule's category come from the installed vize package: `vize explain --list` and
`vize explain <code>` print the codes and their pages. No outside decision is taken on this page beyond that package.

## Key files

| File                                                   | Role                                                                                                       |
| :----------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `vite/vueOptions.ts`                                   | Vize's rules: the `incremental` list the rollouts extend, the per-path entries, and the flip's off entries |
| `vite/checkTasks.ts`                                   | The `lint` and `lint:fix` tasks that run vize over the components                                          |
| `openspec/specs/architecture/lint-toolchain/design.md` | The vize pass, its entries and its decisions, updated by each rollout that ships                           |
| `.agents/skills/oxlint/SKILL.md`                       | The lint conventions a session writes from, updated when a rollout changes one                             |

## Notes

- A rule that fires on the template and the script alike is decided once here, since vize runs over both.
- The type-aware pass is off as a host mismatch, not as a decision on the rules. Its rules return to the table if the
  checker changes.
- Each rollout's commits are reviewed on their own: a rollout that finds a rule misreads the code takes the cheapest of
  an option, a narrower scope or a rule of its own, as `lint-directives` orders it, never a directive per site.
