# Vapor migration

This change moves the repository onto Vue's Vapor compilation mode in gated steps. It takes the 3.6 release candidate, keeps the virtual DOM running beside Vapor through Vue's interop, and switches one whole package to Vapor by its option only, measured before and after. The [deferred program](../../deferred/architecture/vapor-mode-program/design.md) set out the reasons for the order; its revisit trigger is answered by taking the candidate as the accepted pre-release pin the repository already runs elsewhere.

```mermaid
flowchart TD
  P0["Phase 0: pin the 3.6 candidate, install interop, ban the marker"] --> G0{"app and harness suites green, interop proven?"}
  G0 -->|"no: hold with @TODO and upstream link"| H0["record the blocker, stop"]
  G0 -->|"yes"| P1["Phase 1: switch vue-threejs-headless on by its option"]
  P1 --> G1{"bundle, bench, tests, boundary all pass?"}
  G1 -->|"no: record the numbers"| S1["stop or pick the next smallest package"]
  G1 -->|"yes"| P2["Phase 2: plan the app's conversion, one gated batch at a time"]
  P2 --> CHECK["bundle check: the renderer leaves a Vapor-only bundle"]
```

## Findings that shape the change

These were read from the installed packages and the registry, not assumed.

- **The Vue line.** The catalog's `vue` and `@vue/compiler-core` now sit at `^3.6.0-rc.18`, and the lockfile resolves to the release candidate. The repository already pins pre-releases on purpose (the Nuxt 5 nightly, the tsrs release candidate, Drizzle's `rc` tag), and the caret rule keeps a pre-release on its caret, so a stable 3.6.0 reaches the pin when it ships.
- **The peer check.** `pnpm peers check`, the repository's gate, reports no Vue peer issue after the pin. Its three reports (`@nuxt/schema`, `cssnano` and `nuxt`) name Nuxt and cssnano ranges, not Vue. Read directly from the lockfile, 26 packages declare a `vue` peer. Under pnpm's prerelease-aware matching none refuses `3.6.0-rc.18`. Under a strict npm reading, 22 refuse it, because a release candidate is a prerelease that a plain range does not name. A consumer resolving with npm and not pnpm sees a warning for each; the stable 3.6.0 clears them, so no override or hold is needed.
- **Where the Vapor API comes from.** The bundler build of `vue` re-exports `@vue/runtime-vapor` (`export * from "@vue/runtime-vapor"`), so `createVaporApp`, `vaporInteropPlugin`, `defineVaporComponent`, `template`, `insert` and `createComponent` import from `vue` in every Vite build and resolve through its type declarations. Node's CommonJS entry does not carry them, which is why the proof test runs under the Nuxt Vitest environment and not in plain Node.
- **Nuxt's option.** `vue.vapor` in Nuxt 5 nightly installs the `vapor-interop.client` plugin, which calls `vaporInteropPlugin` on the Vue app, and only when the installed `vue` satisfies `>=3.6.0-rc.6`; otherwise Nuxt turns the option off with a diagnostic. The plugin is client-only, so the server render installs no interop. Nuxt compiles no component as Vapor from this option.
- **Vize's switches.** `@vizejs/vite-plugin` takes a `vapor?: boolean` in its `VizeOptions`, which is the package's switch: `getVuePlugins(vizeOptions)` for the Vitest run and `getTsdownConfigurationVue(vizeOptions)` for the build both pass that object to the compiler. The Nuxt module takes the same flag under `compiler`, which is the app's switch. Vize's own marker, a `vapor` attribute on the script block, wins per file over the option, which is why the repository bans writing it.
- **The marker has no lint rule.** Vize's `lint` pass with every preset (`--preset all`) reports no finding for `<script setup vapor>`: the marked and unmarked probe files produced the same non-Vapor findings. Oxlint reads a component's script and not its opening tag. So the enforcer is a scan of the tracked `.vue` files, on the enforcement ladder's test rung, not a lint rule.
- **The interop works both ways in the harness.** A Vapor component rendered inside a virtual-DOM mount, and a virtual-DOM component rendered inside a Vapor app, both render in the proof test (`apps/web/app/test/vaporInterop.test.ts`).

## Phase 0: the pin and the interop

The pin moves the catalog's `vue` and `@vue/compiler-core`, and `pnpm i` regenerates the lockfile. Two transitive packages still resolved the stable compiler: `@vue-macros/common` declares `^3.5.22`, which a prerelease never satisfies, and `@dxup/nuxt` pins `@vue/compiler-dom` exactly. The overrides for `@vue/compiler-sfc` and `@vue/compiler-dom` in `pnpm-workspace.yaml` move them to the candidate, and clear the compiler-node type errors the mixed copies caused. An A/B typecheck of `apps/web` on the base pins gave the same ten errors as the bumped tree, so the bump adds none. `renovate.json` holds the Vue line from automerge with a reason, since a bot's green check does not show a change in what a component compiles to. The catalog keeps its caret, so no second rule is needed when the stable 3.6.0 ships.

The app's interop is Nuxt's option, in `apps/web/configuration/vue.ts`, rather than a plugin the repository writes: writing one would duplicate a mechanism Nuxt already ships. The test harness installs the same plugin on every `@vue/test-utils` mount in `apps/web/shared/test/setup.ts`, since a suite mounts its components through that tool rather than through Nuxt. With no component converted, the install changes no rendered output; the suites show that.

The server gap is recorded as a `@TODO` in `apps/web/configuration/vue.ts`, which names `nuxt/nuxt` as the repository to file against. A Vapor component that runs the runtime on the server throws, with or without the interop plugin on the server, because the runtime parses its templates with `document` (the section below holds the probe). Until it is fixed, no Vapor component may run on the server; the pilot package satisfies that because nothing in the app imports it.

## The marker enforcer

`scripts/src/services/vue/hasVaporScriptAttribute.ts` reads a file's `<script>` opening tags and reports a `vapor` attribute on one. `scripts/src/services/vue/findVaporMarkedFiles.ts` applies it to the `.vue` files among given paths, and `scripts/src/workspace/templates/vaporScriptAttribute.test.ts` applies that to every tracked file. The detector's own fixtures pin what counts: a `vapor` attribute on the script block is the marker, while the same word on another element or as part of a data attribute is not. The proof run marked a tracked component (`SceneMesh.vue`), watched the scan fail on it, and restored the file with no diff.

## Phase 1: the pilot package

The pilot is a whole small package, switched on by its own option. The candidates were measured by counting single-file components and the files that build render functions or virtual-DOM nodes:

| Package                              | Single-file components |              Render-function sources | Consumers in the repo    | Verdict                                                          |
| :----------------------------------- | ---------------------: | -----------------------------------: | :----------------------- | :--------------------------------------------------------------- |
| `vue-threejs-headless`               |                      9 |                          0 in source | none                     | pilot                                                            |
| `vue-phaserjs`                       |                     22 |                          0 in source | app and genshin packages | not a pilot: components wrap Phaser objects, which render no DOM |
| `genshin-interface`                  |                    101 |                          0 in source | genshin packages         | too large for a first pilot                                      |
| `genshin-world`                      |                    245 | 1, beside a custom renderer (TresJS) | app                      | blocked: custom renderers have no Vapor form                     |
| `unplugin-pwa-nuxt`                  |                      1 |                                 none | none                     | a test fixture, not a component package                          |
| headless packages with no components |                      0 |                                 none | app                      | nothing to switch: composables only                              |

The headless packages the scope named (canvas frame, grid layout, editor layout, pdfjs, block editor, survey engine, mjml blocks) hold no `.vue` file, so the option has no component to compile there; they follow when a component is added to them.

`vue-threejs-headless` is the pilot because its nine components are the smallest set that is both real and unused: no app or genshin package imports it, so a regression can only come from the package's own suite, and its source builds no render function. Its tests use `h()` in the harness only, which mounts through the test utility and is not compiled.

### Gates

The pilot lands only when every gate passes, and each gate's numbers are recorded here with the commit that measured them. The thresholds below were fixed before the option was switched on, so the measurement cannot move them.

- **Render threshold.** The mean of each bench run with the option on does not exceed its baseline mean by more than the baseline's own margin of error.
- **Test threshold.** The package's suite passes with the option on, and no assertion is edited to pass.

- **Bundle size, recorded and not gated.** The package's built output, gzipped, before and after the option. No threshold applies: the owner withdrew the bundle gate, and the program is judged on parity, frame time, no TresJS import left and the Vapor-only end state. The repository's bundle record is written by the review, so the number here is a local build, read only for the change.
- **Render benchmark.** A `*.bench.ts` beside the source mounts a list of 1,000 scene pieces with the option off and on, following the bench skill. The committed `*.bench.md` is the number a session quotes.
- **Package tests.** The package's own suite passes with the option on.
- **Interop boundary.** The pilot's components mount inside the app's virtual-DOM harness, and a virtual-DOM parent passes its slots and provides to them, as the proof test checks.
- **Hydration and SSR.** Not applicable to the pilot: nothing in the app renders it, and the Nuxt interop is client-only, so the pilot's components never render on the server.
- **Devtools and hot reload.** Not measured by this change. A driven-browser check is not part of the pilot's gate set, since the repository's run-app rule leaves the layout check to a person.
- **What a Vapor component cannot do.** The pilot's components must not use any of the following, which the release candidate does not support: a custom renderer, a Vapor-native Suspense (a stub in rc.18), KeepAlive's suspense path (a `TODO` in rc.18), `getCurrentInstance` (null in a Vapor component by design), `$el`, `$props`, `$attrs`, `$slots` and `$refs` on a component ref, render-function components, and `moveBefore`-based moves (not used, so a keyed move detaches and reattaches each node).

### Pilot measurements

Recorded in the order the tasks name them. The baseline is the package on the virtual DOM, measured on the commit that adds the bench. These baseline numbers are pre-reshape: the Vue packages design review's verdict is to reshape `vue-threejs-headless` (it has no consumers today), so the baseline is re-taken after that reshape, and the figures below stand as the pre-reshape record.

- **Baseline, package build.** 38 emitted modules: 26,306 bytes raw and 11,977 bytes gzipped in sum.
- **Baseline, consumer bundle.** The package's entry with every export kept, minified, Vue and three external: 8,697 bytes raw and 3,287 bytes gzipped.
- **Baseline, bench (20 samples, a 1,000-piece list).** Mounting: mean 98.97 ms, margin ±9.97%. Mounting then reversing: mean 88.88 ms, margin ±7.98%.

- **Same tree, option off** (the landed tree, with the `SceneCanvas` layout inline). Package build: 38 modules, 26,367 bytes raw and 11,994 gzipped. Consumer bundle: 8,842 raw and 3,327 gzipped. Bench, 20 samples: mounting mean 81.65 ms, margin ±6.11%; mounting then reversing mean 77.79 ms, margin ±5.62%. The package's suite passes, 68 of 68.
- **Same tree, option on.** Package build: 38 modules, 32,633 raw (+23.8%) and 14,451 gzipped (+20.5%). Consumer bundle: 11,727 raw (+32.6%) and 4,029 gzipped (+21.1%). Recorded, with no threshold.
- **Gates, option on.** The package's suite fails 16 of 68 tests, and the render benchmark does not complete, failing with the same `shapeFlag` error. Two causes. First, `@vue/test-utils` 2.6.0 mounts a Vapor root through a virtual-DOM instance that a Vapor root lacks, so `VueWrapper` reads `vm.$.devtoolsRawSetupState` and throws; four `SceneCanvas` tests mount it directly. That is the gap in [vuejs/test-utils#3054](https://github.com/vuejs/test-utils/issues/3054), named in Upstream gaps, whose suites are meant to read rendered DOM rather than component internals, which the package's tests do not. Second, the scene pieces a test gives the canvas's slot are virtual-DOM vnodes rendered inside a Vapor slot, which raises `shapeFlag`, and the camera a Vapor piece provides does not reach its canvas across that boundary (`SceneCameraMissingError`). Installing `vaporInteropPlugin` on every test mount, as the app's setup does, left the count at 16; mounting the canvas under a virtual-DOM host, as the app mounts its Vapor components, also left it at 16. The test gate and the render gate both miss.
- **Outcome: the option is off (task 1.4).** The switch is reverted, the tree is the virtual-DOM build again, and its suite passes 68 of 68. The pilot stops here. No Phase 2 batch starts, since each is gated on the pilot. The baseline is taken again after the `vue-threejs-headless` reshape, and the pilot needs the boundary above solved in the tests before it can be measured again.

## Phase 2: the conversion plan

This is a plan only; nothing here converts a component.

The app's components convert in batches, each batch a gate on the pilot's numbers and on the bundle check below. The order is by the measured win, from the largest repeated region down:

1. The chat message list, a repeated region inside a virtual-DOM Nuxt page. A repeated region is where the interop boundary costs most, so the list is measured before any row converts, with the rows' use of the app's `Ui` wrappers read first.
2. Big tables and lists in the resource and sheet editors, one component per batch.
3. The rest of the app's components, by package, each with its own pilot-style gate.

Suspense stays at a virtual-DOM boundary (the nine Suspense sites in the app), since Vapor's own Suspense is a stub in rc.18. The genshin scene pieces become Vapor-compatible by construction when the scene change ([architecture-scene-components](../architecture-scene-components/design.md)) builds its headless package, since that package was designed without render functions or VNode types.

## The Vapor-only bundle check

The owner asked that the virtual-DOM renderer leave the client bundle once every component is Vapor, and that a check prove it. That is not yet true in the release candidate: in the scene change's Phase 0 probe, a pure Vapor entry was 74.8 KB gzipped against 65.4 KB for the virtual-DOM reference, because `runtime-vapor` imports the app API from `runtime-dom`, which reaches the renderer. The check is therefore designed to measure that and not assume it away.

- **The mode is declared in one place.** `apps/web/configuration/vue.ts` exports `VUE_RENDER_MODE`, and the check reads that one value through `apps/web/configuration/vite.ts`. Interop mode allows the renderer; a vapor-only mode forbids it. The check never reads a list of paths.
- **The check reads the bundler's own module graph.** `apps/web/configuration/vueRendererCheck.ts` is a build plugin whose `generateBundle` reads each client chunk's `modules` record: the exports the bundler kept (`renderedExports`) and the code it rendered (`code`). The code is the tree-shaken output of one module, so a comment that names the renderer, which survives with a function the build kept, does not count as a declaration.
- **The renderer is named by its exports and its declaration.** A kept `createRenderer` export, or a rendered `function baseCreateRenderer(`, marks the renderer. Both signals were measured on the release candidate: the virtual-DOM toy keeps both, and the Vapor-only toy keeps neither. `patch` and `mountElement` are closures inside `baseCreateRenderer`, so they leave with it, and no `createVNode` or `mountElement` reference survives in the Vapor-only toy.
- **The proof.** The same committed plugin ran over three scratch builds of the same page with the release candidate, through the repository's Vite 8 and its Rolldown bundler. The Vapor-only toy passes in vapor-only mode. The virtual-DOM toy fails in vapor-only mode, the build exiting with the plugin's error naming `runtime-core`. The virtual-DOM toy passes in interop mode, which keeps the renderer. The Vapor-only toy still renders about 30 KB of `runtime-core`: feature flags and shared helpers, none of them the renderer, so the check measures the renderer and not the package's size.
- **What is not yet proven.** The app's own client build has not been run in vapor-only mode. Task 3.3 does that.

## Decisions

- **Vapor by option only, never by a component's marker.** Rejected: writing `<script setup vapor>` per file. The marker wins over the option per file, so a marked file compiles differently from its package, and the option is the one switch a package reads. The enforcer is a scan, since no lint rule sees the tag.
- **The app's interop is Nuxt's `vue.vapor` option.** Rejected: a repository-written Nuxt plugin installing `vaporInteropPlugin`, which duplicates the mechanism Nuxt ships and drifts from it.
- **The release candidate stays on its caret, with the Vue line held from automerge.** Rejected: a `followTag` pin for the Vue line, which the caret rule reserves for an exact pin, and a range that excludes the candidate, which would leave the Vapor API unreachable.
- **The pilot is `vue-threejs-headless`.** Rejected: `genshin-world`, whose TresJS custom renderer has no Vapor form; `vue-phaserjs`, whose components wrap Phaser objects that render no DOM; and the composable-only headless packages, which have no component to switch.
- **A Vapor-only check measures the renderer's modules, not its text.** Rejected: a grep over the output, which a comment or a string would trip, and a size ceiling, which the bundle record already is and which cannot say which code is present.
- **The browser suites reach Vue's renderer through `@vue/test-utils`' own extension, not a package's devDependency.** `@vue/test-utils` imports `renderToString` from `@vue/server-renderer` when it loads, and declares that only as an optional peer, so the suites fail to import unless a package links it; the workspace's `packageExtensions` gives test-utils the dependency at the candidate's release. Rejected: a devDependency in each genshin package, which no source file imports, so knip reports it unused; and an alias in the browser configs, which points `vue/server-renderer`'s own re-export back at itself.

## Upstream gaps

- The server interop: `@TODO` in `apps/web/configuration/vue.ts`, which names no open issue. Nuxt adds Vue's interop plugin on the client only, but installing it on the server does not make a Vapor component render there: on 3.6.0-rc.18 a Vapor component renders as an empty placeholder under a virtual-DOM server render, with the plugin and without it. The compiler's `ssr` and `inSSR` options are declared and never read, so no server form is emitted. The minimal reproduction and its draft issue are written, and nothing is filed; the marker's cause should be corrected when the issue is filed.
- The test utilities' Vapor mount: [vuejs/test-utils#3054](https://github.com/vuejs/test-utils/issues/3054) is open, and its pull request is not merged. Until it lands, the suites wrap a Vapor component in a virtual-DOM tree under the interop plugin and read its rendered DOM.
- The Vapor Suspense stub: a `TODO` in `@vue/runtime-vapor`'s `Suspense` component, so Suspense stays virtual DOM.
- The compiler overrides: `@vue/compiler-sfc` and `@vue/compiler-dom` in `pnpm-workspace.yaml`, held for `@vue-macros/common`'s `^3.5.22` range and `@dxup/nuxt`'s exact pin. Their `@TODO` links the Vue releases index, since the stable 3.6 release is not yet tagged, and the overrides drop once no package resolves below the candidate.

## Server render and the shapeFlag probe

These probes ran in scratch projects outside the repository, on `vue` 3.6.0-rc.18 and the Nuxt nightly the repository pins.

- A single-file `<script setup vapor>` component renders on the server. The server build compiles it to the SSR renderer, so the Vapor runtime does not run there.
- A Vapor component that calls the runtime on the server (`defineVaporComponent` with `template()`) throws `document is not defined` in runtime-vapor's `parseTemplate`. Installing `vaporInteropPlugin` on the server does not change that error, so the interop is not its cause.
- In plain Node, `import { template } from "vue"` fails, because the node build of `vue` exports no Vapor API. Nuxt's client-only `vapor-interop.client` plugin works around that gap, and Nuxt's Vapor pull request lists it as unchecked.
- The pilot's `shapeFlag` error did not reproduce. In a DOM renderer, a virtual-DOM child inside a Vapor slot renders under `createApp` with `vaporInteropPlugin`, for a single component, a render function, an array of two, and text, and under `createVaporApp` with the same plugin. Without the plugin the same slots fail with `Cannot read properties of null (reading 'rawSlots')`, and a Vapor root fails with `Cannot read properties of undefined (reading 'anchor')`. The TresJS custom renderer was not reproduced, so the pilot's `shapeFlag` cause is open and no `vuejs/core` draft for it is written.

## Key files

| File                                                           | Role                                                                           |
| :------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| `pnpm-workspace.yaml`                                          | the catalog entries for `vue` and `@vue/compiler-core`                         |
| `renovate.json`                                                | the rule holding the Vue line from automerge                                   |
| `apps/web/configuration/vue.ts`                                | the app's interop option, the declared render mode, and the server `@TODO`     |
| `apps/web/nuxt.config.ts`                                      | the object the `vue` option joins                                              |
| `apps/web/configuration/vite.ts`                               | the Vite plugin list the renderer check joins                                  |
| `apps/web/configuration/vueRendererCheck.ts`                   | the build check that a vapor-only client bundle keeps no renderer              |
| `apps/web/configuration/vueRendererCheck.test.ts`              | the check's three scenarios over fixture bundles                               |
| `apps/web/shared/test/setup.ts`                                | the interop plugin on every `@vue/test-utils` mount                            |
| `apps/web/app/test/vaporInterop.test.ts`                       | the proof that Vapor and virtual DOM render inside each other                  |
| `scripts/src/services/vue/hasVaporScriptAttribute.ts`          | the marker detector                                                            |
| `scripts/src/services/vue/findVaporMarkedFiles.ts`             | the scan over given paths, which the repository test and its fixture both call |
| `scripts/src/workspace/templates/vaporScriptAttribute.test.ts` | the repository scan that enforces the ban                                      |
| `packages/vue-threejs-headless/tsdown.config.ts`               | the pilot's build, where the package option goes                               |
| `packages/vue-threejs-headless/vitest.config.ts`               | the pilot's test run, where the same option goes                               |
| `openspec/deferred/architecture/vapor-mode-program/design.md`  | the program this change takes over                                             |
| `openspec/changes/architecture-scene-components/design.md`     | the scene probe whose bundle numbers the check starts from                     |
