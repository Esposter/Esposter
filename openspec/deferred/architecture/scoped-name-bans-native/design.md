# Scoped Name Bans As Native Entries

The bans of a name only the Vue packages are held to — `getCurrentInstance`, `watchEffect` and its two twins, the Phaser event emitter's raw `emit`, `on` and `off`, and `defineComponent` — written as native `no-restricted-*` entries instead of selectors.

They are selector entries in `scripts/src/services/oxlint/selectorBan/syntaxes/` (`restrictedInstanceSyntaxes.ts`, `restrictedWatchSyntaxes.ts`, `restrictedListenerSyntaxes.ts`, `restrictedComponentApiSyntaxes.ts`), each scoped by its list's `files` to the packages written in the app's components' shape. Every name is a ban native can say, and the rest of the name bans (`z.nativeEnum`, the neverthrow constructors, `createSharedComposable`, `window.localStorage`) already are native.

## What stops it

- **An override replaces a rule's options.** A file sees only the innermost matching override's list, so a native ban scoped to some packages has to be repeated in every override that already replaces the global and import lists inside the app, or a scope that forgot it loses the ban with no report.
- **The names are not repository-wide.** `defineComponent` is used by `tresjs-nuxt`, and the instance and watch conventions are scoped by spec to the Vue packages, so a root-wide entry would be a policy change and not a speed-up.
- **The emitter ban excludes four implementing files**, and native overrides have no exclude list.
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

The saving is a few selector keys, well under a second of one pass, against a ban that can silently stop applying in a scope that forgot it. The restating is what [oxc#20881](https://github.com/oxc-project/oxc/issues/20881) asks oxlint to remove for `no-restricted-imports` — a rule that takes per-folder instances — and the globals and properties rules have the same shape.

## Revisit when

oxlint can add a restriction in one folder without restating the common list, for the imports, globals and properties rules alike. Then each ban becomes one native entry in its package scope, `defineComponent` included, and the four selector lists are deleted with their fixtures; `nativeRestrictions.test.ts` already plants each new entry.

## Cheaper interim

The selector lists, each carrying an unfiled `@TODO` (no upstream issue exists for the globals and properties rules; oxc#20881 names only `no-restricted-imports`) so `pnpm ai:todos:report` lists them until one is filed.
