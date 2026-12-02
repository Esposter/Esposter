# Vize compiler

Vize compiles Vue single-file components in Rust. The library builds and Vitest compile through it ([build pipeline](../build-pipeline/design.md), "Vue components compile through Vize"). The app does too, through `@vizejs/nuxt`, registered with the TresJS element list and its dev lint off. This page sets out which compiler reads which file, what the module costs the build, and which upstream causes of that cost are still open.

## Which compiler reads which file

```mermaid
flowchart TD
    file["A .vue file"] --> owner{"a package build or test, or the app?"}
    owner -- "a package" --> vize["Vize, through getTsdownConfigurationVue and getVuePlugins"]
    owner -- "the app" --> module["Vize, through the @vizejs/nuxt module"]
```

## Library builds

One compiler reaches the build through three entries of the same release. `getTsdownConfigurationVue` adds `@vizejs/unplugin/rolldown` with `isProduction: true`, and `getVuePlugins` adds `@vizejs/vite-plugin` for the Vitest and Vite runs of a package whose tests import `.vue` files, which is opt-in per package. Both take their plugin's own options through the factory's argument. The app registers the fourth entry, `@vizejs/nuxt`, from the same release. The packages pin one another exactly, so Renovate bumps them as one group.

- **Styles go through the bundler's CSS pipeline.** Since `@vizejs/unplugin` 0.664.0, every style block, a `<style src>` with a package specifier included, is handed to the bundler (#11523), so tsdown with `@tsdown/css` writes the package's one `style.css` (`css.splitting` is off, since an unbundled build splits CSS per module otherwise). tsdown joins those rules in the order rolldown renders chunks, which moves between builds of one tree, so `mergeStylesheetsPlugin` writes the file again in module-id order. `deps.alwaysBundle` keeps a sibling package's stylesheet in the package's own CSS, so the built JavaScript never imports a `.css` file that Node cannot load, and the scripts and benchmarks that read a Vue package's `dist` under plain Node keep working.
- **Declarations come from `tsrs`.** `getTsdownConfigurationVue` sets the declaration plugin's generator to `tsrs`, over the package's `tsconfig.build.json` with `tsrs.runExternalCode`, so the `.vue` declarations are written through the same vize content mapper the type check runs ([the type-check change](../../../changes/archive/2026-11-05-architecture-vize-vue-typecheck/design.md)). The declaration program is that tsconfig's own file list, so an ambient `auto-imports.d.ts` is in it (`.agents/skills/build/references/declarations.md`). A component's declaration is vize's component model rather than Vue's `DefineComponent`, and the helper types sit once in a `declare global` block.

The compile-side defects found on the way, each reduced and reported to Vize:

| Issue  | What it was                                                                     | Outcome                                                                 |
| :----- | :------------------------------------------------------------------------------ | :---------------------------------------------------------------------- |
| #11456 | the rolldown entry dropped every `<style src>` block without a warning          | an error in 0.656.0, inlined in 0.658.0, a package specifier in 0.661.0 |
| #11481 | a production build kept the development output shape                            | fixed in 0.661.0 (#11488)                                               |
| #11482 | a package specifier in `<style src>` failed the build                           | fixed in 0.661.0 (#11492)                                               |
| #11483 | a plain `<style>` block was injected into the JavaScript and no CSS was written | fixed in 0.664.0 (#11523)                                               |
| #11457 | the Vite plugin ignored `template.compilerOptions.isCustomElement`              | closed as configuration: `customElements`                               |
| #11484 | `customElements` cannot exclude a tag                                           | closed as not planned: the list above names every tag                   |

## The TresJS elements

The library builds hand Vize the TresJS elements as `tresCustomElements`, a list, because Vize takes element names where Vue asks a predicate. A `Tres*` pattern would also take `TresCanvas`, which must stay a component, so the list names each class that TresJS's own predicate keeps. `tresjs-nuxt` keeps that predicate for the app's compiler, and the list restates it for Vize.

## What the Nuxt module costs

The module is measured against the same tree without it, on an eight-core Windows desktop with 32 GB of memory, on clean production builds of each. On the release the module first left the app, a build took about three times as long. On the current release three builds with the module took between about a minute and a minute and a quarter, and two without it took about a minute, so it costs a few seconds to about a sixth of the build, and the spread between runs is several seconds. The client and server passes each take between a twentieth and a quarter longer, and the Nitro pass is within a second. The client bundle's size is the same to within a fraction of a percent, and every component compiles with none failing.

The dev server is ready in about twenty to forty seconds, as without the module. Every public route answers 200 and renders the same body markup as the baseline's, apart from attribute order, a template's own HTML comment, which the module drops from the development output, and the fragment anchors around it.

A timing plugin in each pass shows where the remainder sits:

- **The pre-compile holds no pass.** The wait between a pass's `buildStart` and its first module request is about a fifth of a second with the module and without it, so no pass waits on a pre-compile.
- **The compile callbacks cost what `@vitejs/plugin-vue`'s cost.** In the client pass the module's SFC transform is about 1,500 calls and under five seconds, against about 2,100 calls and five seconds. In the server pass it is about 300 calls and about a second, against about 600 calls and one and a half seconds, because the client pass's compile is shared.
- **The difference is the module's other hooks.** The client pass's module graph takes two to three seconds longer. The transform bridge adds about a second across every module of the pass, and the module's resolver is entered several thousand times in the client pass where `@vitejs/plugin-vue`'s is not. Neither shows a time in the build's own report, so the remainder is not attributed.

## What upstream settled, and what is open

[Vize issue 13567](https://github.com/ubugeeei-prod/vize/issues/13567) tracks the causes, with the baseline against `@vitejs/plugin-vue` and an after column per release. Closed as completed: the uncached `realpathSync.native` call per dependency ([13557](https://github.com/ubugeeei-prod/vize/issues/13557)), an imported props type resolved again for every component ([13558](https://github.com/ubugeeei-prod/vize/issues/13558)), the pre-compile following the glob rather than the module graph ([13559](https://github.com/ubugeeei-prod/vize/issues/13559)), the server pass repeating the client's analysis ([13560](https://github.com/ubugeeei-prod/vize/issues/13560)), files the plugin already holds touched again ([13561](https://github.com/ubugeeei-prod/vize/issues/13561)), the per-module watched-file set ([13564](https://github.com/ubugeeei-prod/vize/issues/13564)), a compile outside the pre-compile run as a standalone native call ([13565](https://github.com/ubugeeei-prod/vize/issues/13565)), the server environment keeping stale components after a type changes ([13566](https://github.com/ubugeeei-prod/vize/issues/13566)) and type-resolving batches using more CPU at the default thread count ([13569](https://github.com/ubugeeei-prod/vize/issues/13569)).

On Windows the reproduction's three-environment build is below `@vitejs/plugin-vue`'s for every props type, a star barrel of 800 modules included, the web app's clean `nuxt build` takes about a quarter of what it took before the fixes, and the dev server starts without compiling and serves a shared type edit in both environments as fast as `@vitejs/plugin-vue` does. Peak memory is lower than `@vitejs/plugin-vue`'s in a build and in the dev server, so no open item below has a memory budget to stay inside. Open:

- **A hot update of one component still grows with the barrel, by a few hundredths of a millisecond per module.** The hook of a single edit is flat in `@vitejs/plugin-vue` (a millisecond, and under ten at 800 modules) and, in Vize, a few milliseconds at one module, about ten at 200 and over twenty at 800, down from over a hundred. The `realpathSync.native` call per file is gone ([Vize issue 14246](https://github.com/ubugeeei-prod/vize/issues/14246)), the native compile of the edited component overlaps its per-file probes across threads ([Vize issue 14247](https://github.com/ubugeeei-prod/vize/issues/14247), pull request 14255), and the path identities a change event used to end are kept while every answer they came from is held ([Vize issue 14260](https://github.com/ubugeeei-prod/vize/issues/14260)), which took about six milliseconds off the hook at 800 modules. Pull request 14255 weighed a held window, directory stamps and an operating-system change feed and declined each, because freshness must not depend on watcher events, so the probe stays per file and what remains of the gap is that decided behaviour.
- **The dev server's first load is no longer slower than `@vitejs/plugin-vue`'s** ([Vize issue 14263](https://github.com/ubugeeei-prod/vize/issues/14263)), and its start never was: the reproduction's counter preload loads `@vitejs/plugin-vue`'s compiler before the timer starts, which made Vize's start look a few tens of milliseconds slower, and without it Vize starts about fifty milliseconds sooner. Up to 0.829.0 the first load was about a quarter slower on the client, from the module's hooks entered several times per component. From 0.830.0 it answers a dev module id's facts once and asks the host each question once per resolve, which puts the first load below `@vitejs/plugin-vue`'s in both environments on Windows when component urls are requested as `?vue&vize`; the plain file url compiles twice in the browser. The hooks still enter more often than `@vitejs/plugin-vue`'s per component, with about three times the resolves and nearly twice the host lookups on the client, and 0.830.0 removes one of the eight lookups, so most of the gain does not come from fewer entries. The dev resolver still checks an SFC's existence on every resolve, which a Vize test asks for so that a deleted cached SFC returns to the dev resolver before its watcher reports it, and the server still reads every SFC's source each time it loads one. Both are decided behaviour, so neither is a request upstream.
- **A batch of a large barrel uses up to about twice its one-thread CPU at the default thread count**, for a few tenths of a second more in a build of under two seconds, with the wall time falling as threads rise. It is measured and not filed.

The module compiles every component without `typescript` in `apps/web`, and the app typechecks without it, with its client, server and Nitro outputs matching the baseline's sizes to within a percent. The Vitest module list holds the Vize module too, so a component test compiles through the compiler the build uses and the app has no `typescript` dependency. Vize gave a component's main module the id `<file>.vue?vue&vize`, with backslashes on Windows, where `@vitejs/plugin-vue` gives the plain file path, and Nuxt's `nuxt:component-name-plugin` and unhead's `useSeoMeta` transform read that path ([Vize issue 14055](https://github.com/ubugeeei-prod/vize/issues/14055), closed as completed by [pull request 14065](https://github.com/ubugeeei-prod/vize/pull/14065) in 0.816.0); with the family past that release the component tests pass under the module. `@nuxt/vite-builder` also depends on `@vitejs/plugin-vue` unconditionally and no Nuxt option turns it off, so that package stays in the lockfile.

**The content mapper's declarations lagged `vize check`'s.** `vize check` writes a `$ComponentRawProps` that keeps the props a wrapper intersected with a generated component declares, as pull request 14168 changed it. Up to 0.820.x the `virtual-ts.d.ts` the content mapper types the generated code with still had the earlier one, so under `tsrs`, `<LazyFoo hydrate-on-idle />` reported TS2353 for the hydration strategies Nuxt's `LazyComponent` intersects in, though `vize check` accepted it ([Vize issue 14187](https://github.com/ubugeeei-prod/vize/issues/14187)). From 0.821.0 the mapper keeps those strategies, so the one such usage in `App.vue` carries no `@vue-expect-error`; before that, the directive over it was the only suppression, and it failed the typecheck once it suppressed nothing. A global `ComponentCustomProps` declaration of the strategy is not the form: from 0.819.0 it makes every `<component :is>` reject its listeners with TS2353 ([Vize issue 14188](https://github.com/ubugeeei-prod/vize/issues/14188)).

## What holds the module in the app

- **Build time.** A clean production build on Windows is measured against the same tree without the module on every Vize bump that touches the compile path, and the figures above are replaced with it.
- **Server HTML and production client.** `/about` renders the canvas's own `<span>`, which needs the server registration of a component registered for both client and server ([Vize issue 11757](https://github.com/ubugeeei-prod/vize/issues/11757)), and an inline template's `new` on an imported binding must compile to a call the constructor can run. The Deploy workflow loads every sitemap page in a browser after each deploy and fails on a hydration message ([hydration](../hydration/design.md)), so a regression in either shows there.
- **Compilation.** Every `.vue` file compiles with none failing, and props types imported from `@esposter/db-schema`, a private package that emits no declarations, resolve.

## Checking a bump

`vize`, `@vizejs/native`, `@vizejs/unplugin` and `@vizejs/vite-plugin` pin one another and move as one Renovate group, so the library builds, Vitest, the content mapper and the scripts' parser compile with one Vize build.

## Key files

| File                                                               | Role                                                                        |
| :----------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `apps/web/configuration/modules.ts`                                | the Nuxt module list, where `@vizejs/nuxt` registers                        |
| `apps/web/configuration/typescript.ts`                             | the `.vue` content mapper the app's typecheck uses, which needs no module   |
| `apps/web/app/components/Visual/Gem/Index.client.vue`              | the component whose inline template holds the `new` form `/about` exercises |
| `packages/genshin-world/scripts/tres/tresCustomElements.ts`        | the element names the library builds hand Vize                              |
| `packages/tresjs-nuxt/src/services/checkIsTresCustomElement.ts`    | the TresJS predicate the app's compiler uses                                |
| `packages/configuration/src/services/getVuePlugins.ts`             | the Vize Vite plugin a package's Vitest and Vite runs add                   |
| `packages/configuration/src/services/getTsdownConfigurationVue.ts` | the Vize unplugin a package's build adds                                    |
| `packages/db-schema/package.json`                                  | the private package, with no declarations, whose props types must resolve   |
| `renovate.json`                                                    | the rule that groups the Vize packages into one bump                        |
| `pnpm-workspace.yaml`                                              | the `vize` and `@vizejs/*` catalog entries                                  |

## Sources

- [Vize repository](https://github.com/ubugeeei-prod/vize) — the repository of the `vize` and `@vizejs/*` packages.
- [Vize issue 11757](https://github.com/ubugeeei-prod/vize/issues/11757) — the server registration of a component registered for both client and server, which `/about`'s canvas depends on. Closed as completed.
- [Vize issue 12044](https://github.com/ubugeeei-prod/vize/issues/12044) — the per-file `compileSfc` cost of resolving imported props types through the project's configuration. Closed as completed by a barrel fix that reaches a barrel of named re-exports. The server environment's cache it also names is the one issue 12153 closed.
- [Vize issue 12059](https://github.com/ubugeeei-prod/vize/issues/12059) — the cost of a star barrel, which each call walked in full. Closed as completed by pull request 12063.
- [Vize issue 12062](https://github.com/ubugeeei-prod/vize/issues/12062) — the growth with the square of a star barrel whose modules import different types from a shared star barrel. Closed as completed by pull request 12063.
- [Vize pull request 12063](https://github.com/ubugeeei-prod/vize/pull/12063) — the bound on a star export's walk and the validation shared across the calls of one turn.
- [Vize issue 12151](https://github.com/ubugeeei-prod/vize/issues/12151) — the transform hook's cache key on Windows, under which the client pass compiled every component again. Closed as completed.
- [Vize issue 12153](https://github.com/ubugeeei-prod/vize/issues/12153) — the cache the server environment's hook reads, which the pre-compile never filled. Closed as completed by pull request 12156, which keeps a client and a server cache that both reuse the pre-compile.
- [Vize issue 13557](https://github.com/ubugeeei-prod/vize/issues/13557) — the uncached `realpathSync.native` call per dependency per compiled component, with a reproduction of a thousand components typed through a star barrel, in one environment and in three. Closed as completed.
- [Vize issue 13558](https://github.com/ubugeeei-prod/vize/issues/13558) — an imported props type resolved again for every component, at a native cost per component that grows with the barrel behind the type. Closed as completed.
- [Vize issue 13559](https://github.com/ubugeeei-prod/vize/issues/13559) — the pre-compile of every globbed component in every environment, including components nothing imports and environments that import none. Closed as completed.
- [Vize issue 13560](https://github.com/ubugeeei-prod/vize/issues/13560) — the server environment repeating the client's parsing, script analysis and type resolution. Closed as completed.
- [Vize issue 13561](https://github.com/ubugeeei-prod/vize/issues/13561) — a file the plugin already holds read, stat'ed and probed again in each environment's pre-compile, in `load` and in `resolveId`. Closed as completed.
- [Vize issue 13564](https://github.com/ubugeeei-prod/vize/issues/13564) — the dev server's watched-file set kept per module, so shared dependencies are handed to the watcher again for every component. Closed as completed.
- [Vize issue 13565](https://github.com/ubugeeei-prod/vize/issues/13565) — every compile outside the pre-compile, from the server environment's first load to a hot update's dependents, run as one standalone native call per component, not in a batch. Closed as completed.
- [Vize issue 13566](https://github.com/ubugeeei-prod/vize/issues/13566) — the server environment left serving components compiled against a type that has since changed, because the hot update looks up dependents for the client environment only. Closed as completed.
- [Vize issue 13567](https://github.com/ubugeeei-prod/vize/issues/13567) — the tracking issue over the nine causes, with the full baseline against `@vitejs/plugin-vue` and an after column per release. Closed as completed.
- [Vize issue 14246](https://github.com/ubugeeei-prod/vize/issues/14246) — a hot update calling `realpathSync.native` once per file behind the edited component's props type, so a single edit grows with the barrel. Closed as completed in 0.827.0.
- [Vize issue 14247](https://github.com/ubugeeei-prod/vize/issues/14247) — a standalone compile of one component checking every file behind its props type, about a twentieth of a millisecond per file on Windows. Closed as completed in 0.827.0 by pull request 14255, which overlaps the checks across threads and declined a held window, directory stamps and a change feed.
- [Vize issue 14260](https://github.com/ubugeeei-prod/vize/issues/14260) — the filesystem epoch keeping its `realpath` answers across a change event but not the path identities computed from them, so each edit computes them again for every dependency. Closed as completed in 0.829.0, which keeps each identity while every answer it came from is still held.
- [Vize issue 14263](https://github.com/ubugeeei-prod/vize/issues/14263) — the dev server's first load running more JavaScript per component than `@vitejs/plugin-vue`: the resolver entered several times and each component's source read and probed several times. Open until a Linux run confirms the Windows one, which the 0.830.0 release put below `@vitejs/plugin-vue`'s.
- [Vize issue 13569](https://github.com/ubugeeei-prod/vize/issues/13569) — type-resolving native batches slower at the default thread count than on one thread, the barrel files revalidated by every thread under the type cache's global lock. Closed as completed.
- [Vize issue 12932](https://github.com/ubugeeei-prod/vize/issues/12932) — the content mapper's one-line comment for a `v-for` alias, which a pattern over several lines broke. Closed as completed by pull request 12938, which the 0.749.0 release carries, so the menu items component destructures its item again.
