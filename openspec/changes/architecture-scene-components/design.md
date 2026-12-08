# Scene Components

A scene piece is an ordinary single-file component that renders no element of its own. A composable attaches the piece's three.js object to the parent object it receives through provide and inject, and removes that object when the component's scope ends. The declarative markup stays, the TresJS renderer goes in phases, and each phase is gated.

## Why

The Genshin world's scene is written two ways at once. A minority of its objects are declared as TresJS tags, and the rest are built in script and mounted through `primitive` wrappers, some fifty of them. Each component then disposes what it built by hand: more than a hundred dispose calls across about fifty files, with two styles coexisting. Per-frame motion is written in one place to Vue refs, and one component, the login scene, does so every frame.

The renderer is the blocker. TresJS builds on Vue's custom renderer, and the Vapor mode in the 3.6 release candidate has no custom renderer hook, so the scene stays virtual DOM for as long as TresJS is in it. The [Vapor program](../../deferred/architecture/vapor-mode-program/design.md) records that boundary.

This change does not make the Genshin world's frames faster. The per-frame cost is three.js and TSL draw work, which a component style does not touch, and the one component that writes Vue refs every frame does so through two refs that phase 1 removes. What the change buys is less boilerplate, one disposal rule, and the removal of the scene as a blocker to a Vapor tree.

## What works today against what the change adds

Today the scene is `@tresjs/core` 5.x mounted through `TresCanvas`, with the renderer chosen by a `renderer` prop that points at `createTresRenderer`. The `tresjs-nuxt` module registers every TresJS component and composable into the app, and the Vize compiler reads a list of custom element names from the Genshin world's scripts so that the templates compile.

The change adds renderless scene pieces, one attach-and-dispose composable, the headless package that holds the Vue layer, and a canvas that is ours. It removes TresJS, `tresjs-nuxt` and the Vize element list once nothing imports them.

## How it works

Each phase is a gate. Phase 4 is not part of this change: it is the existing deferred Vapor program, which waits for a stable Vue 3.6.

```mermaid
flowchart TD
  P0["Phase 0: probes<br/>nothing committed"] --> G0{"Feature table within<br/>renderer, loop, sizing, camera, attach?"}
  G0 -->|"larger"| R0["Record why, in this design"]
  G0 -->|"within"| P1
  R0 --> P1["Phase 1: cleanup<br/>door and camera in the loop, one disposal composable, Session split"]
  P1 --> P2["Phase 2: headless package<br/>pilot on one small scene"]
  P2 --> G2{"Pilot gate<br/>captures, frame time, bundle"}
  G2 -->|"any gate fails"| S["Stop, record the cause here"]
  G2 -->|"all hold"| P3["Phase 3: convert the rest"]
  P3 --> G3{"Nothing imports TresJS"}
  G3 -->|"yes"| A["Absorb TresJS under the absorption flow"]
  A --> D["Deprecate tresjs-nuxt on npm, by the owner"]
```

### Phase 0: probes

Phase 0 commits nothing. It runs three throwaway probes and records their results in this design before phase 1 starts.

- **The renderless pattern on the 3.5 line.** A parent group, a piece under `v-if`, a keyed `v-for` that reorders, a hot module reload and a scope teardown, observed for each.
- **The same piece compiled as Vapor on the 3.6 release candidate.** A throwaway project, so the attach and dispose behaviour under Vapor is seen before any scene depends on it.
- **The TresJS feature table.** Every TresJS feature the repo uses, including pointer events, the `useTres` fields, the `useLoop` order, any loader, and anything from another `@tresjs` package, plus every consumer of TresJS outside `genshin-world`. The gate: if the table is larger than renderer, loop, sizing, camera and attach, the probe stops and records why each extra item is in or out of scope before phase 1 starts.

The reading that wrote this design already finds more than those five. Canvas props and events (the ready and before-loop events, tone mapping, clear alpha, shadows), the render-mode flag, the canvas instance type, the `OrbitControls` component from `@tresjs/cientos` in a consumer outside the world, and the Vize element list are all in use. No loader and no pointer picking on scene objects was found in app code. The phase 0 record decides each extra item.

### Phase 1: cleanup that pays alone

Three changes, each valid and worth keeping with or without the rest.

- The login door and the camera move in the render loop. The door's position, the rush time and the rising flag stop being refs and computeds, and their template bindings go, so the login scene writes no Vue state per frame.
- One ownership-and-disposal composable replaces the hand-written dispose calls and the `useDisposedMesh` helper. A user of a resource never disposes it.
- The world's composition root, `World/Session`, splits into a canvas, a session composable and the screens. The root is around two thousand lines, mostly wiring.

Each part keeps the touched suites green and its parity captures unchanged.

### Phase 2: the headless package

The Vue layer is `vue-threejs-headless`, named as the [headless package shape](../../specs/architecture/headless-package-shape/design.md) names a Vue package and following `vue-pdfjs-headless`. The owner asked for `vue-threejs`, but that npm name is taken by an unrelated package, so the package takes the `-headless` form. It is created with `pnpm ai:package:new`. Its one entry holds the attach-and-dispose composable and the scene piece conventions. It is piloted on one small scene, chosen by the phase 0 table.

The pilot passes three gates or the conversion stops, and the cause is recorded in this design. The parity captures of the pilot scene must be unchanged. Its frame time must not be worse. Its bundle must not be larger, measured with the [bundle size record](../../specs/architecture/bundle-sizes/design.md).

### Phase 3: convert the rest, then remove TresJS

The remaining scenes convert to scene pieces, the apps/web Visual/Gem scene among them, since it is the consumer outside `genshin-world` that gives the headless package its second consumer. Once no file imports a TresJS package, TresJS is absorbed under the [dependency absorption flow](../../specs/architecture/dependency-admission/design.md): the survey, the upstream audit of every TresJS issue with an evidenced verdict, the replacement behind the call sites, the swap, the residue sweep and the verification.

`tresjs-nuxt` is published to npm. Its removal from the repository is a deprecation on npm, by the owner's hand, never an unpublish from a session, following the file-organization skill's npm lifecycle.

## Decisions

- **Renderless single-file components, with a composable that attaches the object.** The piece keeps declarative markup, `v-if` and `v-for`, and the composable does the attach and the removal. Rejected: custom elements standing in for the three objects. Reading the 3.6 release candidate's source, a Vapor template clones its element from an inert template and sets each prop by `key in el`, so while the element has not upgraded an array prop becomes an attribute string; a move fires disconnect and connect; and delegated events reach the document, not the element. The upgrade timing is the first thing the phase 0 Vapor probe confirms.
- **No custom compiler of our own.** Rejected: a compiler that emits the scene, because it would have to be kept in step with Vize's five jobs on every Vue release.
- **Not waiting for a Vapor custom renderer.** Rejected: waiting, because the 3.6 release candidate has no renderer hook and no proposal for one was found in the Vue repository. The scene pieces need no renderer, so they do not wait on one.
- **Not moving to SolidJS with solid-three.** Rejected: a rewrite of the scene in another framework, and solid-three's own README says it is early development and not yet ready for production use.
- **Not imperative-only scene code.** Rejected: dropping the markup, because the declarative tree is the form that reads and writes best, for people and for AI agents, and every scene piece already maps to one part of it.
- **Per-frame values are plain mutations.** A frame writes to three.js objects and uniforms in the loop. A template never reads a value written per frame, so a frame does not re-render a component.
- **The engine stays free of Vue.** `genshin-engine` imports no Vue and no TresJS package, and the Vue layer lives in `vue-threejs-headless`. Rejected: the scene pieces inside `genshin-engine`, which would break that rule, and inside `genshin-world` alone, which would leave the attach rule without a second consumer to hold it to.
- **Disposal follows ownership.** A piece disposes what it created and never a resource handed to it. Rejected: the current pattern of each component disposing whatever it touches, which is how a shared geometry gets disposed under a live user.
- **A missing parent throws.** A piece mounted with no parent object throws a named error. Rejected: attaching to nothing, which fails silently, the same way a null instance did in the Vapor work this change builds on.

## Key files

| File                                                              | Role                                                                                   |
| :---------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/components/Login/Scene/Index.vue`     | the login scene whose door and camera refs phase 1 moves into the loop                 |
| `packages/genshin-world/src/components/World/Session/Index.vue`   | the world's composition root, split in phase 1                                         |
| `packages/genshin-world/src/composables/useDisposedMesh.ts`       | the disposal helper that phase 1's one ownership composable replaces                   |
| `packages/genshin-world/src/services/scene/createTresRenderer.ts` | the custom renderer hook, removed with TresJS in phase 3                               |
| `packages/genshin-world/scripts/tres/tresCustomElements.ts`       | the element list the Vize compiler reads for the TresJS tags, removed in phase 3       |
| `packages/genshin-world/parity/main.ts`                           | the parity harness that provides the witness and the scene context the captures read   |
| `packages/genshin-engine/package.json`                            | the engine whose no-Vue rule this change keeps                                         |
| `packages/tresjs-nuxt/src/module.ts`                              | the published Nuxt module that registers every TresJS component, deprecated in phase 3 |
| `packages/tresjs-nuxt/src/runtime/TresCanvas.client.ts`           | the canvas wrapper the renderer is entered through, replaced by ours in phase 3        |
| `apps/web/configuration/modules.ts`                               | the module list that registers `tresjs-nuxt` and the element list                      |
| `apps/web/app/components/Visual/Gem/Index.client.vue`             | the consumer outside `genshin-world`, the headless package's second consumer           |

## Notes

- The phase 0 table is the authoritative list of TresJS features. The counts in this page are magnitudes, and the table replaces them when phase 0 ends.
- A scene piece renders a comment placeholder and no element, so it adds nothing to the page's DOM and nothing to the accessibility tree.
- Nothing here changes a player's view. The gates are the parity captures, the frame time and the bundle, and a phase whose gate fails records its cause here rather than being adjusted to pass.

## Sources

- The Vue core releases page, for the 3.6 line's release candidate and the absence of a stable 3.6 release at the time of this design.
- The Vue core repository's Vapor runtime, for the absence of a custom renderer hook in the release candidate.
- The TresJS repository's core package, for the renderer built with Vue's custom renderer and the peer range.
- The solid-three repository's README, for its stated maturity, and Solid's own site, for its no-virtual-DOM model.
- The npm registry's dist-tags for `vue` and `@tresjs/core`, for the release lines the catalog and the status read compare against.
