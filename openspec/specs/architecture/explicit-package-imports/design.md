# Explicit package imports

A Vue package imports the Vue and Pinia names it uses, so its source is valid TypeScript with no build step, and the app alone auto-imports.

## Why a package's source stands alone

A package's `source` export condition hands its TypeScript to the editor, the typecheck, the app's tests and a changed-file test run. Source that only works after a build plugin injected its imports would make every one of those readers repeat the plugin. So `vue-phaserjs`, `genshin-interface` and `genshin-world` write `import { ref, computed } from "vue"` and `import { defineStore } from "pinia"` like every other package, and nothing in the build, the Vitest plugin set or the lint configuration injects or declares them.

```mermaid
flowchart LR
  SRC["package source<br/>with its own imports"] --> TC["typecheck"]
  SRC --> ED["editor"]
  SRC --> APPT["the app's tests"]
  SRC --> SEL["changed-file selection"]
  SRC --> BLD["the package's build"]
```

The app is the exception by design: its `app/` tree keeps Nuxt's auto-imports, a convenience for application code that a library cannot assume of its consumer.

## What holds it

The typecheck is the whole regression test: with no ambient declaration, a use with no import is an unresolved name. No test scans for it, since that would be a second enforcer of what the compiler already owns.

## Decisions

- **Keep the plugin and exclude the package in each consumer.** Rejected: every new consumer of the source repeats the exclusion, and the source stays invalid on its own. The app's exclusion of `vue-phaserjs` from Nuxt's auto-import transform is gone with it.
- **Declare the names ambient by hand.** Rejected: it types the names and injects nothing, so a consumer without the declaration cannot typecheck the source.
- **Register the packages' exports with Nuxt for the app to auto-import.** Rejected: these are libraries and not Nuxt modules, and the app already imports from them by name.
- **A test that scans for missing imports.** Rejected: the typecheck owns it.

## Key files

| File                                                               | Role                                                                          |
| :----------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| `packages/configuration/src/services/getTsdownConfigurationVue.ts` | The Vue build: the compiler and the stylesheet merge, no import injection.    |
| `packages/configuration/src/services/getVuePlugins.ts`             | The Vue plugin set a Vitest run compiles components with: the compiler alone. |
| `apps/web/configuration/imports.ts`                                | The app's own auto-imports, with no exclusion for a package.                  |
