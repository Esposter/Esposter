# Explicit package imports

A Vue package imports the Vue and Pinia names it uses, so its source is valid TypeScript on its own, and the auto-import plugin and everything built around it are deleted.

Built on the [build pipeline](../../specs/architecture/build-pipeline/design.md), whose source export it makes safe for every consumer, and on the [affected test runs](../architecture-affected-test-runs/design.md), whose changed-file selection reads a package's source through that export.

## Goals

- **Source that stands alone.** No file in a package needs a build step to be valid, so the editor, the app's tests, a changed-file run and any future consumer read it as it is.
- **One convention.** Packages import explicitly, the app alone auto-imports. The lint override that makes the three packages the exception goes.
- **Less to keep.** A plugin step in two places, a declaration writer and its test, three committed declaration files, five ignore entries, a dependency and the app's exclusion all exist to support the injection.

Not a goal: changing the app. Its Nuxt auto-imports stay.

## How it goes

```mermaid
flowchart TD
  A["a package's source uses ref, computed, defineStore<br/>with no import"] --> B["add the imports<br/>the plugin is still on, so an import it would inject is a no-op"]
  B --> C{"typecheck and the package's tests green<br/>with the plugin still on?"}
  C -->|no| B
  C -->|yes| D["delete the plugin step, the declarations<br/>and the lint override"]
  D --> E{"typecheck green with no ambient names?"}
  E -->|an unimported name| B
  E -->|yes| F["cleanup: ignores, dependency, app exclusion, pages"]
```

The two steps are separate commits per package so each is green alone: the first changes no behaviour, the second removes what nothing uses.

## What the count is

A scan of the three packages for a name from the generated declarations used with no import found a couple of hundred source files. Most are `.vue` files and the largest share is the world package. The names are a short list: `computed`, `ref`, `useTemplateRef`, the lifecycle hooks, `watch`, `shallowRef`, `storeToRefs` and `defineStore`. A file's import line is derived, not written: for each name the declarations map it to the module it comes from, `vue` or `pinia`, and the typecheck's own "cannot find name" lists what is missing.

## Why typecheck is the whole regression test

Once `auto-imports.d.ts` is gone, a use with no import is an unresolved name, which the package's typecheck already fails. The packages' unit suites already run under the plain Vitest configuration for their `.ts` modules and now for their `.vue` ones too. A test that scanned for missing imports would be a second enforcer of what the compiler owns, so none is written.

## What is deleted

| What                                                                                                                  | Why it existed                                            |
| :-------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| The `AutoImport` step in the Vue tsdown configuration and in the Vue Vitest plugin set                                | Injected the missing imports                              |
| `autoImportDeclarationsPlugin`, its test and the constants that feed it                                               | Wrote the declarations the editor and typecheck read      |
| The three `auto-imports.d.ts`                                                                                         | Typed the ambient names                                   |
| Their ignore entries in the formatter, the unused-code check, the review's generated list and the build's output list | Kept a generated file out of every tool                   |
| The lint override that bans an explicit import in these packages' components                                          | Enforced the ambient form                                 |
| The `unplugin-auto-import` dependency and its catalog entry                                                           | The plugin                                                |
| The app's exclusion of `vue-phaserjs` from Nuxt's auto-import transform                                               | A workaround for Nuxt rewriting a linked library's source |
| The build and lint pages' paragraphs on the ambient declarations                                                      | Describe the mechanism                                    |

The app's exclusion is the one entry that depends on something external, an open Nuxt issue, so it is removed only if the app's build and tests pass without it, and its marker goes with it; if they do not, it stays and the task records why.

## Decisions

- **Keep the plugin and keep excluding the package in each consumer.** The status quo. Rejected: every new consumer of the source repeats the exclusion, and the source stays invalid on its own.
- **Declare the names ambient by hand in each package.** Keeps the bare names and drops the plugin. Rejected: it types the names and still injects nothing, so a consumer without the declaration cannot even typecheck the source.
- **Register the packages' exports with Nuxt for the app to auto-import.** The pattern a Nuxt module uses. Rejected: these are libraries, not Nuxt modules, and the app already imports from them by name.
- **Write a test that scans for missing imports.** Rejected: the typecheck is the enforcer once the declarations are gone.

## Risks and what holds them

| Risk                                                          | What holds it                                                                                                     |
| :------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------- |
| A name the scan misses stays unimported                       | The typecheck after the deletion fails on it, and the plugin step stays until it passes.                          |
| A declaration build writes a private name into a shipped type | Component prop types were already imported by the lint rule's own allowance; the shipped `.d.ts` is checked once. |
| The app's exclusion was hiding another problem                | It is dropped last and kept, with a note, if the app's build or tests fail without it.                            |

## Key files

| File                                                                  | Role                                                      |
| :-------------------------------------------------------------------- | :-------------------------------------------------------- |
| `packages/configuration/src/services/getTsdownConfigurationVue.ts`    | Loses the `AutoImport` step and the declaration plugin.   |
| `packages/configuration/src/services/getVuePlugins.ts`                | Loses the same two entries; keeps the compiler plugin.    |
| `packages/configuration/src/services/autoImportDeclarationsPlugin.ts` | Deleted with its test.                                    |
| `packages/configuration/src/services/constants.ts`                    | Loses the auto-import presets and options.                |
| `oxlint/autoImportPackageOverrides.ts`                                | Deleted; the app's own rule keeps `getAutoImportedPaths`. |
| `apps/web/configuration/imports.ts`                                   | Loses the exclusion of `vue-phaserjs`.                    |
| `knip.config.ts`                                                      | Loses the two generated-file ignores.                     |
| `packages/configuration/oxfmt/oxfmtConfiguration.ts`                  | Loses the generated-file ignore.                          |
| `scripts/src/services/review/constants.ts`                            | Loses the generated-file entry.                           |
| `vite/services/constants.ts`                                          | Loses the build-output entry.                             |
