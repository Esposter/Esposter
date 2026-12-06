# Tasks

Nothing here adds a test: the typecheck of each package is the regression test, and the packages' existing suites run unchanged. Each package is two commits, the imports first and the deletion after, so each is green alone.

## 1. Imports

- [ ] 1.1 Add the missing `vue` and `pinia` imports to `vue-phaserjs`'s sources and tests, read off the package's own declarations, with the plugin still on. Verify: the package's typecheck and its suite pass, and a re-run of the scan finds no source file using a name from the declarations without importing it ('A package's source stands alone', held by the typecheck).
- [ ] 1.2 The same for `genshin-interface`. Verify: its typecheck and suite pass and the scan is empty.
- [ ] 1.3 The same for `genshin-world`, split across subagents by folder of its components and its modules. Verify: its typecheck and suite pass and the scan is empty.

## 2. The mechanism

- [ ] 2.1 Delete the `AutoImport` step and the declaration plugin from the Vue tsdown configuration and the Vue Vitest plugin set, `autoImportDeclarationsPlugin` with its test, the auto-import constants, the three `auto-imports.d.ts`, and the lint override with its helper's package-side use. Verify: each of the three packages' typecheck, build and suite pass with no ambient name, which is the typecheck holding 'A package's source stands alone'.
- [ ] 2.2 Remove every ignore entry that hid the generated file: the unused-code check's two, the formatter's, the review's generated list and the build's output list. Verify: a grep for `auto-imports.d.ts` across the repository finds nothing outside the archive and the ledgers.
- [ ] 2.3 Remove the `unplugin-auto-import` dependency from the configuration package and the workspace catalog, and run `pnpm i`. Verify: the lockfile no longer names it and the configuration package's build passes.

## 3. The app

- [ ] 3.1 Remove the app's exclusion of `vue-phaserjs` from Nuxt's auto-import transform and its `@TODO`, if the app's build and its suites that import the package pass without it. Verify: the app's build and the suites importing the package pass; if not, the exclusion stays and the commit body says what failed.

## 4. Ship

- [ ] 4.1 Rewrite the owning pages: the build skill's source-exports and declarations pages, the `file-organization` and `oxlint` skills' lines that say a package's components auto-import, and the build pipeline design's list of a task's rewritten files. Verify: a grep for the plugin's name, the declarations file and the override's name across `openspec` and `.agents` finds only the archive and the ledgers, and `pnpm exec openspec archive architecture-explicit-package-imports --yes` merges the delta.
- [ ] 4.2 Sweep the ledgers that mention the mechanism for rows it ended. Verify: the grep above is clean in `.agents/ledgers`.
