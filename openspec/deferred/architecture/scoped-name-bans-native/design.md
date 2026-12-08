# Scoped Name Bans As Native Entries

The bans of a name only the Vue packages are held to — `getCurrentInstance`, `watchEffect` and its two twins, the Phaser event emitter's raw `emit`, `on` and `off`, and `defineComponent` — written as native `no-restricted-*` entries instead of selectors.

They are selector entries in `scripts/src/services/oxlint/selectorBan/syntaxes/` (`restrictedInstanceSyntaxes.ts`, `restrictedWatchSyntaxes.ts`, `restrictedListenerSyntaxes.ts`, `restrictedComponentApiSyntaxes.ts`), each scoped by its list's `files` to the packages written in the app's components' shape. Every name is a ban native can say, and the rest of the name bans (`z.nativeEnum`, the neverthrow constructors, `createSharedComposable`, `window.localStorage`) already are native.

## What stops it

- **An override replaces a rule's options.** Each matching override removes the rule and inserts its own (`apply_overrides` in oxlint's `config_store.rs`), so a file sees only the last matching override's list. A native ban scoped to some packages is therefore built into every override that already sets the global and import lists inside the app, by spreading the shared lists in `oxlint.config.ts`, which is what the oxc maintainers advise on [oxc#20881](https://github.com/oxc-project/oxc/issues/20881). A scope that forgot it loses the ban with no report.
- **The names are not repository-wide.** `defineComponent` is used by `tresjs-nuxt`, and the instance and watch conventions are scoped by spec to the Vue packages, so a root-wide entry would be a policy change and not a speed-up.
- **The emitter ban excludes four implementing files.** An override takes `excludeFiles`, so that is expressible, and it is one more override to keep in step with the list.
- **No stock rule covers them**: oxlint ships no Vue rule for these names.

## Other hosts, probed

| Ban                         | `vize lint` script rule                                                      | Plugin inside oxlint             |
| --------------------------- | ---------------------------------------------------------------------------- | -------------------------------- |
| `getCurrentInstance`        | `script/no-get-current-instance` reports the import and the call, a superset | same, but the pass is far slower |
| `watchEffect` family        | `script/no-restricted-globals` reports the call                              | same                             |
| emitter `emit`, `on`, `off` | `script/no-restricted-members` reports each                                  | same                             |
| `defineComponent`           | not reported; `script/no-options-api` reports only the options-object form   | same                             |

`vize lint` lints a plain `.ts` file as well as a component, so a pass over `**/*.{ts,vue}` would hold these. It is a second host for a script ban, with a directive form this repository has not adopted, and the ladder in `lint-toolchain` names oxlint for script and Vize for templates (`vize-lint-in-oxlint` holds the plugin's cost).

## Why deferred

The saving is a few selector keys, well under a second of one pass, against a ban that can silently stop applying in a scope that forgot it. Nothing outside the repository is missing: oxlint already does this through overrides and a TypeScript config. [oxc#20881](https://github.com/oxc-project/oxc/issues/20881) asks for a per-folder form of `no-restricted-imports`, and its maintainers answered with that spread; the globals and properties rules have the same shape, and no issue is filed for them.

## Revisit when

A profile of the pass shows these four lists' selector keys costing real time, or oxlint gains a per-folder addition for the restriction rules. Then each ban becomes one native entry in its package scope, `defineComponent` included, and the four selector lists are deleted with their fixtures; `nativeRestrictions.test.ts` already plants each new entry.

## Cheaper interim

The selector lists. They carry no `@TODO`: no upstream fix is waited on, and a marker for our own work is a finding.
