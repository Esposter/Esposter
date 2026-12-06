# Explicit package imports

## Why

Three Vue packages, `vue-phaserjs`, `genshin-interface` and `genshin-world`, write `ref`, `computed`, `defineStore` and the rest with no import. Their own build injects the imports with `unplugin-auto-import`, and a committed `auto-imports.d.ts` types the names. A couple of hundred source files across the three depend on it, most of them single-file components.

A library's source is a contract other tools read: the `source` export condition hands it to the app's tests, the editor and a changed-file test run. Source that only works after one build step makes every consumer repeat the step. The app already pays for it: it excludes `vue-phaserjs` from Nuxt's auto-import transform with a `@TODO`, and the build skill records that putting the app's build on source is "not wanted" because of this one package. The lint config makes it worse: it bans the explicit import in these packages' single-file components, so the convention enforces the flaw.

The rest of the repository already imports explicitly: every other package, and the packages' own `.ts` files by the lint rule. Only the app takes auto-imports, as an application's convenience.

## What changes

- **The three packages import what they use.** Every Vue and Pinia name in their source and tests is imported from `vue` or `pinia`, so a file stands alone under any resolver.
- **The mechanism is deleted.** The plugin step in the build and in the Vitest plugin set, the declaration writer and its test, the committed declarations, the lint override that bans the import, the dependency and every ignore entry that existed to hide the generated file.
- **The app's exclusion of `vue-phaserjs` is dropped** if its build and tests pass without it.
- **The owning pages are rewritten** to say a package imports explicitly and the app alone auto-imports.

## Not in this change

- **The app's own Nuxt auto-imports.** Application code keeps them.
- **Putting Nuxt's build and Nitro on source.** This removes the package-side blocker the build skill names; whether to take that trade is a separate decision.
- **New tests.** Typecheck already fails on an unimported name once the declarations are gone, and the packages' existing suites run without the plugin.

## Capabilities

### New capabilities

- `architecture/explicit-package-imports`: a Vue package's source imports the names it uses and needs no build plugin.
