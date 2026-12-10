# Scene Components

A scene piece is an ordinary single-file component that renders no element of its own. A composable attaches the piece's three.js object to the parent object it receives through provide and inject, and removes that object when the component's scope ends. The declarative markup stays, the TresJS renderer goes in phases, and each phase is gated.

## Why

The Genshin world's scene is written two ways at once. A minority of its objects are declared as TresJS tags, and the rest are built in script and mounted through `primitive` wrappers, some fifty of them. Each component then disposes what it built by hand: dispose calls in about thirty files, in two styles, the genshin-world ownership helper and a hand-written unmount beside it. Per-frame motion is written in one place to Vue refs, and one component, the login scene, does so every frame.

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
  G0 -->|"within"| R0
  R0 --> P2A["Phase 2, first: audit<br/>every TresJS issue, open and closed"]
  P1["Phase 1: cleanup, not gated on phase 0<br/>door, disposal and Session split"] --> P2A
  P2A --> P2["Phase 2: API from the audit and the probes, Vapor-first, pilot on one small scene"]
  P2 --> G2{"Pilot gate<br/>captures, frame time, bundle"}
  G2 -->|"any gate fails"| S["Stop, record the cause here"]
  G2 -->|"all hold"| P3["Phase 3: convert the rest"]
  P3 --> GD{"Done gate<br/>parity, frame time, no TresJS, Vapor-only"}
  GD -->|"any measure worse"| S
  GD -->|"all measures better"| A["Replace TresJS under the absorption flow"]
  A --> G3{"Nothing imports TresJS"}
  G3 -->|"yes"| D["Deprecate tresjs-nuxt on npm, by the owner"]
```

### Phase 0: probes

Phase 0 commits nothing. It runs three throwaway probes and records their results in this design. Phase 1 does not wait on them: it pays with or without the rest, and only phase 2 draws on the phase 0 record.

- **The renderless pattern on the 3.5 line.** A parent group, a piece under `v-if`, a keyed `v-for` that reorders, a hot module reload and a scope teardown, observed for each.
- **The same piece compiled as Vapor on the 3.6 release candidate.** A throwaway project, so the attach and dispose behaviour under Vapor is seen before any scene depends on it.
- **The TresJS feature table.** Every TresJS feature the repo uses, including pointer events, the `useTres` fields, the `useLoop` order, any loader, and anything from another `@tresjs` package, plus every consumer of TresJS outside `genshin-world`. The gate: if the table is larger than renderer, loop, sizing, camera and attach, the probe stops and records why each extra item is in or out of scope in this design.

The reading that wrote this design already finds more than those five. Canvas props and events (the ready and before-loop events, tone mapping, clear alpha, shadows), the render-mode flag, the canvas instance type, the `OrbitControls` component from `@tresjs/cientos` in a consumer outside the world, and the Vize element list are all in use. Two cientos loaders, `useGLTF` and `useTexture`, are used in that same outside consumer's scene. No pointer picking on scene objects was found in app code. The phase 0 record decides each extra item.

#### Record

The three probes ran as throwaway projects outside the repository, with their `node_modules` removed afterwards. The versions were Vue 3.5.47, the repository's locked line, for the renderless probe, and Vue 3.6.0-rc.18 with `@vitejs/plugin-vue` 6.1.1 for the Vapor probe. The shared pins were three 0.187.0, Vite 8.4.2 and `@vizejs/vite-plugin` 0.866.0, the catalog's version. Each behaviour ran in headless Edge through `playwright-core` against the Vite dev server, with the page reading the scene's objects, its disposal calls and its log. The probes measure `dispose()` calls on objects and never draw a frame, so no GPU resource was freed or read.

**0.1, renderless pieces on Vue 3.5.47 (VDOM).** A piece is an SFC whose template is empty or a slot. A parent group provides the Object3D, and a composable attaches the piece's object on setup and removes it when the scope stops.

- Mount: every piece's object is a child of its group. The page holds no element, only the comment anchors.
- A piece under `v-if` that turns false leaves its object out of the group and disposes its geometry and material once each. Turning it true again creates a new object.
- A keyed `v-for` reorder from a, b, c to c, b, a sets up, unmounts and disposes nothing, and every object keeps its identity. The group's child array keeps attach order, not template order, so a piece that needs a draw order must set it.
- A keyed insert appends the new object to the group's children.
- A nested `v-if` inside a keyed `<template v-for>` touches only the toggled item's object.
- The group's `v-if` turning false runs the group's scope dispose first, which removes the group from the root, then each child's beforeUnmount and scope dispose in template order, then the unmounted hooks. Each child disposes its resources once per teardown.
- A piece passed through a slot, and a piece behind an intermediate component that renders the slot, both attach to the group that provides. A piece with no provider throws the named error, which reaches the app's error handler.
- Hot reload of a template-only edit keeps every object and every disposal count, with no full reload. A script edit re-creates every instance: the old object leaves the group and is disposed, the new one attaches, and the group objects survive. No mesh leaks, and no full reload.

**0.2, the same pieces compiled as Vapor (Vue 3.6.0-rc.18).** Three entries ran the same steps: a VDOM root with `vaporInteropPlugin` rendering the Vapor app, a pure `createVaporApp`, and the VDOM reference.

- On every step of 0.1 the Vapor pieces match the VDOM pieces, with two differences. The teardown order differs: the group's children detach before the group's own scope dispose. A template-only hot reload re-creates every piece, where VDOM keeps them. A script edit re-creates in both. Final scene state is the same.
- An empty `<template></template>` and a slot-only `<template><slot /></template>` compile and mount under Vapor, and their attach results match.
- Provide and inject cross the interop boundary in both directions. The VDOM root's provided object reaches a Vapor group, and a VDOM piece inside a Vapor group's slot attaches to that group.
- Client bundles, production builds, gzip, with a three-only baseline of 38.3 KB: the VDOM reference is 65.4 KB, 27.1 KB over the baseline. The pure Vapor probe is 74.8 KB, 36.5 KB over. The VDOM root with interop is 105.9 KB, 67.6 KB over. On this release candidate the pure Vapor probe is larger than the VDOM one, not smaller. The Vapor entries import Vue's runtime-with-vapor build, which also carries the VDOM runtime. The default `vue` build does not export `createVaporApp` at all, so a Vapor app needs that alias, or a release whose default build exports the Vapor API.
- `@vizejs/vite-plugin` 0.866.0 with `vapor: true` compiles a `<script setup vapor>` SFC to Vapor output: template, `renderEffect`, `createIf` and `createFor`, with no VDOM helper. Mounted in the browser it renders, updates on click, and toggles its `v-if` and `v-for` correctly. It works.
- Not confirmed here: the Decisions section above says the Vapor probe confirms custom-element upgrade timing. This probe built no custom elements, since the chosen approach is renderless, so that claim stays unconfirmed.

**0.3, the TresJS feature table.** Read from the repository's source under `apps/` and `packages/`, with the TresJS loop order read from its source. Scope is one of: in the five (renderer, loop, sizing, camera, attach), or out, with the reason.

| Feature                                                                                                                             | Consumers                                                                                                                                                                                  | Replacement                                                                                                                                    | Size                         | Scope                                                                                  |
| :---------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- | :------------------------------------------------------------------------------------- |
| `TresCanvas`: mount, canvas element, resize                                                                                         | `genshin-world` Character/Scene, Login/Screen, Props/Fixture, World/Session                                                                                                                | an own canvas: a `<canvas>`, a resize observer, the renderer from `createGenshinRenderer`, and a frame loop                                    | small                        | renderer, sizing (in)                                                                  |
| `renderer` prop set to `createTresRenderer`                                                                                         | the four `genshin-world` canvases above                                                                                                                                                    | `createGenshinRenderer` called by the own canvas; the TresJS setup-context type goes                                                           | trivial                      | renderer (in)                                                                          |
| Canvas props: `tone-mapping`, `clear-alpha`, `shadows`, `shadow-map-type`, `dpr`                                                    | Login/Screen, Character/Scene, Session                                                                                                                                                     | set once on the renderer: tone mapping, clear alpha, the shadow map, the pixel ratio                                                           | trivial                      | renderer, sizing (in)                                                                  |
| `render-mode` manual or always, and `renderer.advance()`                                                                            | World/Session, `useWorldCamera.ts`, `useSceneReady.ts`                                                                                                                                     | the own canvas's on-demand drawing, owing one frame on unpause; `useWorldCamera.ts` cites TresJS issue 1487 for the owed frame                 | real work                    | loop (in); its reproduction is the pilot's first risk                                  |
| Canvas events `@ready`, `@loop`, `@before-loop`, `@error`                                                                           | Props/Fixture (`ready`); Session (`before-loop` steps frames and holds, `loop` lifts the teleport, `error` calls `onReady`)                                                                | the own canvas emits them from its setup and its loop                                                                                          | small                        | loop (in); Session's `error`-as-ready wiring is kept or changed on purpose, in phase 1 |
| `TresCanvasInstance` reads: `context.camera.activeCamera`, `context.renderer.advance()`                                             | Session, `useWorldCamera.ts`, `WorldCameraOptions.ts`                                                                                                                                      | the own canvas exposes its camera ref and its advance function                                                                                 | small                        | camera, loop (in)                                                                      |
| `useTres()` fields: `camera`, `renderer`, `scene`, `sizes`, `advance`                                                               | about twenty composables and components, among them Login/Scene (`scene`, `sizes`), `useSceneReady.ts` (`advance`), and the rest (`camera`, `renderer`)                                    | provide and inject of the own canvas's context, the pattern the attach composable uses                                                         | small                        | camera, renderer, sizing (in)                                                          |
| `useLoop()` `onBeforeRender` (about twenty consumers), `onRender` (Login/Scene), `render` (`usePostPipeline.ts`)                    | the composables and components in `genshin-world`                                                                                                                                          | a per-frame callback list on the own canvas, ordered by priority then registration, run before the frame; `render` replaces the frame function | small; the order is the risk | loop (in)                                                                              |
| `TresMesh`, `TresGroup`                                                                                                             | `genshin-world`: Login/Scene, Props/Fixture, Quest/Beam, Realm, Rivers, Waterfalls, Windrise (mesh); Login/Scene, Landmark Building, Offering, Pillar, Statue, Landmarks, Windrise (group) | scene pieces that attach a `Mesh` or a `Group`                                                                                                 | small each                   | attach (in)                                                                            |
| `TresPerspectiveCamera`                                                                                                             | Character/Scene, Login/Scene, Props/Fixture, Session                                                                                                                                       | a piece that attaches a `PerspectiveCamera` and makes it the canvas's active camera                                                            | small                        | camera (in)                                                                            |
| `TresMeshStandardMaterial`, `TresBoxGeometry`, `TresCylinderGeometry`, `TresPlaneGeometry`                                          | Props/Fixture, Realm, Login/Scene                                                                                                                                                          | the material and geometries built in the piece, which the piece owns and disposes                                                              | trivial                      | attach, disposal (in)                                                                  |
| `TresAmbientLight`, `TresDirectionalLight`                                                                                          | Props/Fixture, Realm                                                                                                                                                                       | scene pieces around `AmbientLight` and `DirectionalLight`                                                                                      | trivial                      | attach (in)                                                                            |
| Prop mapping: `position`, `rotation`, `rotation-y`, `look-at`, `fov`, `far`, `intensity`, `target`, `cast-shadow`, `receive-shadow` | every tag consumer above                                                                                                                                                                   | an explicit mapping in each piece; `look-at` becomes `lookAt()`                                                                                | small                        | attach (in)                                                                            |
| `primitive` with `:object`                                                                                                          | about thirty files, most in `genshin-world`: Fishing, World, Login, Character                                                                                                              | the attach composable itself, taking an existing object                                                                                        | trivial                      | attach (in); Gem/Scene's `dispose` attribute is decided in phase 3                     |
| cientos `useGLTF` and `useTexture`                                                                                                  | none since B4                                                                                                                                                                              | three's `GLTFLoader` and `TextureLoader`; `genshin-world` already loads its textures with `TextureLoader`                                      | small                        | loader, out of the five: phase 3, with the Gem conversion                              |
| cientos `OrbitControls`                                                                                                             | none since B4                                                                                                                                                                              | three's `OrbitControls`, which `apps/web`'s fluid simulator and globe scene already import                                                     | trivial                      | control, out of the five: phase 3                                                      |
| `isWebGPURenderer`                                                                                                                  | Grass, Landmark/Tree, Plants, Windrise, `usePostPipeline.ts`                                                                                                                               | a plain property check on the renderer                                                                                                         | trivial                      | renderer (in)                                                                          |
| Pointer events and raycasting on scene objects                                                                                      | none: no raycaster, and no pointer handler on a Tres tag                                                                                                                                   | none                                                                                                                                           | none                         | out: unused                                                                            |
| `extend`, auto-imported as `extendTres`                                                                                             | none: no call site                                                                                                                                                                         | none                                                                                                                                           | none                         | out: unused; goes with `tresjs-nuxt`                                                   |
| The `glsl` option of `tresjs-nuxt`                                                                                                  | not set in `apps/web`                                                                                                                                                                      | none                                                                                                                                           | none                         | out: unused                                                                            |
| `tresjs-nuxt` auto-imports and registrations: every `use*` export, `TresCanvas`, `OrbitControls`                                    | Visual/Gem uses none of these since B4                                                                                                                                                     | explicit imports from the own packages; the module goes in phase 3                                                                             | small                        | module, out of the five: phase 3                                                       |
| Vize element list `tresCustomElements`, `checkIsTresCustomElement`, and the `templateCompilerOptions` import                        | `genshin-world/scripts/tres`, `apps/web/configuration/modules.ts`, the `tresjs-nuxt` module                                                                                                | removed once no Tres tag remains                                                                                                               | small                        | compiler configuration, out of the five: phase 3                                       |
| `@tresjs/core` and `@tresjs/cientos` pins, and `apps/web`'s direct cientos dependency                                               | the consumers above                                                                                                                                                                        | removed with the absorption                                                                                                                    | trivial                      | dependency, out of the five: phase 3                                                   |

The table is larger than the five, so the gate records why each extra item is in or out. Every extra item that is out is a phase 3 removal, such as the loaders, the controls, the module, the element list and the pins, so none of them changes phase 1 or phase 2. The one extra item that touches phase 1 and phase 2 is the manual render mode with its owed frame. The own canvas must reproduce it before the pilot's parity captures can pass, so it is the pilot's first risk.

**Verdict: continue.** Phase 1 starts. Phase 2 opens with the TresJS upstream audit, then builds `vue-threejs-headless` as a redesign taken from that audit and these probes, not as a port. Nothing in the probes contradicts the attach rule on either Vue line, and no table row needs a different package shape. The attach composable is about ten lines, so the package earns its place through its second consumer and the pilot gate, which is where this design already tests it. "Do not build the package" was not triggered. As of the design review, neither the second consumer nor the pilot exists: no file outside the package imports it, and the reshape in [the design review](#design-review) comes before the pilot.

**Not run.** The probes never drew a frame, so the disposal counts are `dispose()` calls and not GPU frees. Vue 3.6 is a release candidate, so its behaviour may change at stable. The bundle sizes are one production build per entry, and each includes the probe's harness. TresJS's loop order was read from its source, not measured. Nuxt, SSR, the parity captures, frame time and the Visual/Gem render belong to phases 1 to 3 and were not run here.

### Phase 1: cleanup that pays alone

Three changes, each valid and worth keeping with or without the rest.

- The login door and the camera move in the render loop. The door's position, the rush time and the rising flag stop being refs and computeds, and their template bindings go, so the login scene writes no Vue state per frame.
- In a converted scene, one ownership-and-disposal composable replaces the hand-written dispose calls and the `useDisposedMesh` helper. A user of a resource never disposes it. Done: the helper is gone, and the composable is `useOwnedResources` in genshin-world. The design review moves it into the package, so there is one path, not two.
- The world's composition root, `World/Session`, splits into a canvas, a session composable and the screens. The root is around two thousand lines, mostly wiring.

Each part keeps the touched suites green and its parity captures unchanged.

#### The LoginScreen capture's variance

The login title's still (`genshin:parity` `scenes`, and the shot behind it) moved with the machine's speed in three places, each of which the harness or the login fixture now holds still. The scene itself is unchanged.

- **The frames were stepped without the scene's requests.** A faked clock moves one frame per step, but the scene asks the browser for its next frame only once the last has drawn, which takes real time. A step taken before that request fired nothing, and the frame after it covered two steps, so the still came out different by how the steps fell. Each step now waits for the request (`waitForRequestedFrame`): up to the ready timeout while the page loads, so a late first frame does not switch the wait off, and up to two seconds for each of the scene capture's settle steps.
- **The walkway's glide ran through the title's frames.** A still shot later showed a further part of the glide, and a real-clock still showed it by several percent of full scale. The login fixture now holds the walkway at the title's opening moment (`computeLoginGlideTitleScrolled`), where the glide starts and a player first sees the title.
- **The scene's random numbers were unseeded.** The scene draws its lightning and wildlife from `Math.random` each frame. The parity page seeds it with `PARITY_RANDOM_SEED`.

Ready is reached at the scene's mount, which can come before its renderer has drawn anything. The shared loop gives up its frame wait for a page that asks for no frame, so a props still was shot blank that way in one of the compares. The scene captures now take `SETTLE_FRAMES` steps after ready, each waiting for its request, before the shot (`scenes/captureScene.ts`). The visual suite holds its scenes with its own `stillProps` and is unchanged. The motion pass (`measureMotion`) also runs on the faked clock and shares the frame wait, so its timing changed with this harness; its readings were not re-measured here.

The cloud textures are written in idle callbacks, and the ready signal does not wait for them outside witness mode. That is a latent race, not the cause measured here: the faked clock runs idle callbacks with the steps, and the login's runs agree to the byte.

Result: three consecutive `scenes compare` runs on the same build read the login and the props stills byte-identical to their baseline (equal sha256, 0.0000% mean difference), and the world within its bound. Task 1.4 rests on this.

#### The WorldScreen capture's variance

Task 1.6 measured what moves the WorldScreen still between runs of unchanged code. Nothing here is landed: the committed capture has no pin, so the bound stays at 0.5 and the five-run clause does not hold. A tenth of that bound is 0.05. Every figure is the mean difference between two runs, as a percentage of full scale, over every pair of the five runs.

- **Sky held only** (`heldMinutes`, released at the settle window): runs 1 to 3 at 0.0001 to 0.0009; run 4 against runs 1 to 3 at 0.054, with 11.7 percent of pixels differing and a largest step of 205. The residual is time-driven animation that accumulated while the page loaded.
- **Frame clock held through the load** (`performance.now` held, and moved by each settle frame; the sky runs from it): five runs, ten pairs. Two runs were identical (0.0000); the other nine ran 0.053 to 0.084. LoginScreen and PropsFixture were exact in all five runs.
- **The same, with a counter on the load frames** (pre-ready frames 223, 227, 66, 104 and 245): ten pairs from 0.0049 (runs 1 and 3, 2.6 percent of pixels, largest step 60) to 0.084. Frame count does not sort the runs into their outcomes. LoginScreen was exact in three runs and 0.03 percent against its baseline in two (about 10 percent of pixels), so the hold is not yet clean for LoginScreen either.
- **Frame clock held, plus 15 seconds of real-time frames before the settle window** with the clock not moved: ten pairs from 0.037 to 0.084. LoginScreen moved 0.03 to 0.05 percent against its baseline in every run, so the wait is rejected.

Ruled out by measurement:

- **A global offset.** A sub-pixel shift search finds zero the best match in the pairs tried, so the differences are per object, not the whole frame moving.
- **Timers or wall-clock reads in the render path.** The engine's only `setInterval` is the music player's.
- **Temporal jitter.** The parity page provides the witness, which switches the post chain to SMAA and keeps no temporal history.
- **Frame-count parity.** Runs 1 and 3 differ in pre-ready frames by a factor of three and nearly agree.

Not ruled out: the differences are edge-only, on the character, the statue and the foliage. That fits the toon outline pass. `SharedToonOutlinePassNode` builds its outline materials the first time a view meets them, and its `compileAsync` waits for the GPU to go idle, so a silhouette can draw before or after its pipeline exists. This is not measured.

One batch run failed in `openParityPage` at `clock.pauseAt` with "Cannot fast-forward to the past". It was not reproduced, and its capture was excluded from the figures above.

The held-clock diff is not in the repository. Its approach is the one described above: the page's `performance.now` held in an init script, and a step before each settle frame.

#### Held frame clock, five runs

The frame clock is held through the load (`performance.now` stands still in an init script, and each settle frame moves it on before the frame runs: `isFrameClockHeld`, `captureScene`). Every figure is `scenes compare` on a fresh worktree at the queue's tip, the captures served from its own source.

- **Untouched, the baseline as written before this change.** LoginScreen 0.0000 in five runs of five, PropsFixture 0.0000. WorldScreen against its baseline 0.1176, 0.2284, 0.2516, 0.2892 and 0.2144 percent. Pairwise, the five WorldScreen captures differ by 0.08 to 0.18 percent (20 to 61 percent of pixels). The brief's 0.0275 LoginScreen reading in three of five runs did not recur here.
- **Held, with the baseline rewritten from one held run.** LoginScreen 0.0000 and PropsFixture 0.0000 in ten runs of ten. WorldScreen against the rewritten baseline 0.0654, 0.0656, 0.0524, 0.0526 and 0.0007 percent; pairwise 0.0024 to 0.0690 (up to 13.8 percent of pixels). The runs split into two clusters, about 0.065 and about 0.001, and the source of that split is not isolated. Tasks 1.6a to 1.6c stay open.
- **The bound** `SCENE_MAX_MEAN_DIFFERENCE_PERCENT.WorldScreen` is 0.1, the smallest round value above the largest run of the fixed load wait series below (0.0952 percent), and the constant's comment says so. LoginScreen and PropsFixture stay at zero.
- **Environment, not the scene.** Commit 35533ac6d9 made `genshin-interface` build as Vapor, and its dist imports Vapor helpers that Vue 3.6.0-rc.18 does not export, so Node's import of the parity scripts fails (`genshin-world/definitions` reaches the interface root). The captures were run against the pre-Vapor interface dist, copied into the worktree for the Node side only; the parity page itself is served from source. The main checkout's interface dist is that same pre-Vapor build.

#### Fixed load wait, five runs

A load step waited for the page's frame request for two seconds at most (`FRAME_REQUEST_WAIT_MS`), and one first frame that came later expired that wait and switched it off for the rest of the load. On the TresJS build, `LoginScreen` took ten steps with one expiry; on the converted build it took ten with none, and the frames drawn before its still differed, 42 against 43 post-chain draws. So the still depended on how fast the first frame arrived. The load now waits up to the page's ready timeout for each frame (`waitForRequestedFrame(page, PARITY_READY_TIMEOUT_MS)`), and a page with no frames pays that timeout once.

Five runs of the untouched tree against a baseline written by the same harness: LoginScreen 0.0000 and PropsFixture 0.0000 in five of five. WorldScreen 0.0069, 0.0523, 0.0654, 0.0067 and 0.0952 percent (3.9 to 15.4 percent of pixels). The WorldScreen split between about 0.007 and about 0.05 to 0.10 remains and its source is not isolated, so it is the floor this change measured rather than a removed cause. Pairwise, the five WorldScreen captures differ by 0.0008 to 0.0962 percent (0.5 to 16.1 percent of pixels), the largest pairs being run five against runs one and four. The bound stays at 0.1 because the largest run is 0.0952: it is not lowered further, and it is not raised. The largest pair sits at the bound, so a sixth run may read past it, and that is the gate's floor rather than a margin.

#### Login batch on the fixed harness

The converted Login (`Login/Screen`, `Login/Scene`, and the post pipeline's host) is the conversion the batch record accepts as B3. Its canvas wrapper took the package's inline `position: relative` over the host's class rule, so it had no box and some runs drew no scene: a black frame with only the interface, 37.85 percent of `LoginScreen` differing. The host now gives the wrapper `height: 100%` and `width: 100%` and leaves its position to the package. The first five-run attempt on the fixed harness was void: two `scenes compare` series overlapped on one parity page, and its captures were discarded.

With the wrapper fixed, `LoginScreen` reads 0.0408 percent of full scale against a bound of 0, with 11.80 percent of pixels differing and a largest step of 152 levels. It read the same in every run of the earlier five-run series, and one run on the fixed harness reads it again. `PropsFixture` reads 0.0000 and `WorldScreen` 0.0649, in bound. The untouched tree's `LoginScreen` is exact in five of five runs on the fixed harness, so 0.0408 is outside its spread, and the gate fails by its own rule.

Opened by eye: the converted and the baseline `LoginScreen` frames look the same (the towers, the walkway, the cloud sea, the moon, the stars and the interface), and the converted frame's tower and walkway edges read as the baseline's. The difference, amplified twenty times, sits on the star glows, on the silhouette edges of the towers and walkway, and on the cloud-sea edge, with no shape or position that differs. It is deterministic and not visible to the eye, but it is outside the zero spread, so the zero-spread reading stops B3; the image clause of the batch gate accepts it (see the batch record).

Ruled out: the clear alpha (the figures are identical without it), the camera's aspect, field of view, position and orientation (matched to the TresJS camera exactly), the near and far planes, the shadow map type, the glide delta and the frame order, and the cloud layer's time uniform (never written). Open: the post chain's frame count and its TAA history. Under the earlier harness the converted scene drew 43 post-chain frames before its still and the TresJS build 42, and the star glows point at the post chain. Not isolated.

The cost is the wait itself. The baseline write took 408 seconds, 8.5 times the tool's usual 48 seconds, because each frame is now awaited rather than skipped, and a compare run takes about seven minutes. The frames are the same frames the clock steps through, so no step runs ahead of the page.

#### Batch gate, by the owner's decision

The owner's decision for the conversion batches, which replaces the bound-0 reading for a converted scene: a converted scene passes when its pairwise difference from the baseline is within the spread of the untouched tree measured in the same session (a control series of five runs), and when its before and after captures are opened and read by eye, with what was seen written beside the figures. A difference outside that spread, or one visible in the images, still fails. The bounds are not loosened for this.

#### Session root record

Task 1.5 measured the root on `ai/queue` at `49054ffa73`, before any concern moved. The file is 1,573 lines: a script of 1,007 lines and `</script>`, a template of 512 lines, and a style block of 51. The script rows partition its 1,007 lines by the concern each run of statements serves, so each row is measured, not estimated. The key counts are the arguments each composable call takes.

| Concern                                                                             | Script lines | Template lines | Keys fed                                         |
| :---------------------------------------------------------------------------------- | -----------: | -------------: | :----------------------------------------------- |
| Save sync: the save read, `useWorldSave`, `useWorldSaveSync`                        |           95 |              0 | 59 (57 state, 2 callbacks)                       |
| Frame loop: `useWorldFrame`                                                         |           33 |              0 | 30                                               |
| Interaction dispatch: `useWorldInteractionDispatch`                                 |           29 |              0 | 26                                               |
| Interactables: `useWorldInteractables`                                              |           23 |              0 | 17                                               |
| Combat: `useWorldCombat`                                                            |           44 |              0 | 9                                                |
| Menu slice: commissions, map, expeditions; `MenuScreen` and the expedition loader   |           43 |            247 | not counted                                      |
| HUD slice: HUD visibility, camera, HUD frame, pointed landmark; the HUD templates   |           45 |             88 | not counted                                      |
| Canvas: refs, witness, input; the canvas template                                   |           19 |             88 | not counted                                      |
| Dialogue slice                                                                      |           26 |             15 | not counted                                      |
| Domain slice                                                                        |           24 |             12 | not counted                                      |
| Abyss slice and doings                                                              |           21 |             21 | not counted                                      |
| Fishing slice                                                                       |           17 |              1 | not counted                                      |
| Reputation slice                                                                    |           13 |              1 | not counted                                      |
| Bag slice                                                                           |           25 |              0 | not counted (its screen is in the menu template) |
| Shop slice                                                                          |            7 |              1 | not counted                                      |
| Other screens: cooking, crafting, forge, statue, game over, card duel, teleport     |            0 |             34 | not counted                                      |
| Store starts, session start, screen store, quests, rank, mail, puzzles, party, glue |          399 |              4 | not counted                                      |
| Imports                                                                             |          144 |              0 | not counted                                      |
| Total                                                                               |        1,007 |            512 | 59 in the save sync                              |

The brief named 28 keys for the dispatch call. The call takes 26, which is what the file holds. The save sync's 59 is 57 state values plus the emit and the getter the sync takes, so the keys a store must expose are 57. Two readings matter for the order. The save and the frame calls carry more state than any other concern, and the dispatch and interactables calls share most of their keys, so one owner for both takes the largest piece of the root in one change. The screen slices carry most of the template, so their move is the largest in lines.

Chunk 1, the save sync, moved the save's store slices out of the root. Sixteen stores each expose `toSave`, the slice of the save they own, beside their state. `useWorldSaveSync` collects those slices and takes no keys for them, and the root's call keeps the values no store holds yet: the composable-owned systems (the boss defeats, the card game, the trounce, the spiral abyss, the trials, the mining, the commissions, the fishing) and the static saved fields (the Companionship EXP, the realm's placements and plantings, the investigation day, the Traveler's name). `services/save/toGenshinSave.ts` is replaced by `toComposableGenshinSave.ts`, which those values pass through, and the round-trip suite reads the save back through the stores. The root went from 1,573 lines to 1,536. Those remaining values move into their stores before the sync can drop them, which is the next part of this chunk's concern and not yet done. The chunk moved the root only about 40 lines because it keeps passing 29 values for composable-owned state and static saved fields, so the next sitting must start with the frame loop and dispatch, not more saves.

The scene compare does not settle this chunk. The baseline was recorded before the chunk. LoginScreen and PropsFixture held at zero in most runs, with one run at 0.03% on LoginScreen. WorldScreen measured 0.27% on HEAD, and 0.18% to 0.79% across four runs of the chunk on the same code, so the residual moves by about 0.6 points between runs, and the 0.5% bound sits inside that spread. The bound is not loosened for this. The scene's run-to-run noise is a finding to fix in the compare before a chunk can be judged by it, and until then 1.5 stays open.

#### Frame loop record

The frame's steps are registered by the features that move on their own, not called from the root. `store/frame.ts` holds the registry: each step runs at the slot its state is advanced at (`models/world/WorldFrameSlot.ts`, in the order the frame ran them before), in slot order and registration order within a slot. The frame store reads the input as its first step and clears the registry when the session stops. The screen store owns the screen step and `checkIsWorldInPlay`, which the owners read, and the pause is a getter the root passes it at start. The owners register in their own setup or start: the mining and outcrop steps, the domain, trial and abyss steps, the puzzle steps (in the puzzle store's start), the gadget and quick-use steps, the quest tracker, the cursor, the HUD's seconds and gadget cooldown, the menu, the shortcut wheel, the HUD's hide key, the elemental sight (`composables/useWorldElementalSight.ts`), the party switch and the boss moves (both in the combat composable, which takes the domain's queued attacks), and the dev holds last. `useWorldFrame`, its options model, its test and its bench are removed, since the bench measured the single frame function the registry replaces, and the frame's cost is not re-measured here.

The interaction step, the frame's last registered step, is described in the interaction dispatch record below. The root's frame call of about thirty values is gone, and the owners' unit tests keep the step functions they test, fed the values their options name. The Session and World Screen browser suites pass, and the composable, store and save suites pass, but the scene compare has not run, since it waits for task 1.6.

#### Interaction dispatch record

The prompt a press acts on is dispatched by the interaction store (`store/interaction.ts`). Each feature that acts on a kind registers its entries at an order (`models/interaction/InteractionDispatchOrder.ts`) that keeps the order of the single chain they came from: the first entry of the prompt's kind that matches runs, and a kind's general entry is last of its kind. The owners are the pickups, chests, cooking, forge, statues, archive and crafting stores, which register in their `start` since it runs on each mount, and the shrines, trounce blossoms, outcrops, offerings, domains, Abyss, fishing, home realm and talks composables, which register in their setup. The read is the frame's interaction step, registered by `useWorldInteractables` at its slot: it reads the prompt, collects the Oculus the body touches, auto-recovers on the statue in reach, and dispatches. The root passes nothing to the dispatch, which is gone with its options model of twenty-nine values. The values the owners read are passed to the owners that read them: the chests' random source, the offerings' frostbearing places, the home realm's body, the talks' five values, and the read step's input state and max-health getter. The interaction store clears with the frame when the session unmounts. The root is 1,495 lines, down from 1,521. The registry's ordering, kind isolation, replacement and stop are tested in `store/interaction.test.ts`, and the owners' suites, the Session and World Screen browser suites and the typecheck pass. The scene compare has not run.

### Phase 2: the headless package

Phase 2 opens with the upstream audit, before any API is written. Its first task reads every TresJS issue, open and closed, with its comments, under the dependency absorption flow's upstream audit, and gives each one a verdict with its evidence. The findings are inputs to the API design, not a step left for the removal. An in-scope defect's reproduction is its failing test in task 2.3, named by its issue number, and the audit records its verdict.

The package is a redesign, not a port. Its API is designed from the audit and the phase 0 probes, Vapor-first, with no TresJS name, alias or adapter. The call sites in the converted scenes move to the new form in the change that writes it. The API, its rule mapping, the pilot and the conversion batches are in [api.md](api.md).

Its scope is what the monorepo's own scenes use, no more: the rows of the phase 0 table that name a consumer here, in `genshin-world` or an app. The package is small and working rather than complete. A feature with no consumer in the repo is not built, however many upstream issues ask for it, and an audit rule applies only where it touches a feature that is in. A scene that later needs one more brings it with its own change.

The Vue layer is `vue-threejs-headless`, named as the [headless package shape](../../specs/architecture/headless-package-shape/design.md) names a Vue package and following `vue-pdfjs-headless`. The owner asked for `vue-threejs`, but that npm name is taken by an unrelated package, so the package takes the `-headless` form. It is created with `pnpm ai:package:new`, and its spec area, named for the package under the specs folder, carries the audit's Upstream table, moved out of this design when the package is created. Its one entry holds the attach-and-dispose composable and the scene piece conventions. It is piloted on one small scene, chosen by the phase 0 table.

The pilot passes two gates or the conversion stops, and the cause is recorded in this design. The parity captures of the pilot scene must be unchanged. Its frame time must not be worse. Its bundle is recorded beside the TresJS build, as the [bundle size record](../../specs/architecture/bundle-sizes/design.md) reads it, and no gate reads it, as the done gate says. The pilot's first risk is the manual render mode with its owed frame, which the table names.

#### Audit record

The audit ran before any API was written. Its record is [the upstream audit](../../specs/vue-threejs-headless/upstream/design.md), moved there by task 2.3: every item of the two trackers named once, the out-of-scope items grouped by reason, and a verdict with its evidence for each in-scope issue, about 250 in `Tresjs/tres` and about 25 in cientos. The table sits there because it runs to hundreds of rows. Reproductions were not run in the audit, so each in-scope defect's reproduction is its failing test in task 2.3. Pull requests that close no tracker item take no verdict of their own.

The in-scope verdicts are about 60 cannot-happen-by-construction, about 100 must-handle and about 90 not applicable in `Tresjs/tres`. The package must satisfy these rules, ordered by how many issues each answers:

1. Attach and detach a piece's object with its scope (about 25).
2. Per-canvas context, provide and inject in setup, named errors for a missing parent or camera (about 20).
3. One closed render policy, with owed frames (about 15).
4. Explicit props per piece, no generic prop patch (about 15).
5. Sizing from the parent's box, a resize that sets size and camera in one tick, ready after the first drawn frame (about 14).
6. Renderer settings set once in one factory, WebGPU init awaited (about 11).
7. One ordered per-frame list, one clock read per frame (about 10).
8. A camera piece that registers itself as active and owns its frustum (about 10).
9. Teardown releases the context, with remount and transition tests (about 10).
10. Three objects held shallow, per-frame values plain and never read by a template (about 8).
11. One owner per resource, disposed once (about 8).
12. Loads outside setup, with a pending state (about 7).
13. One three copy checked by the build, the bundle gate on built output (about 6).
14. Frame cost measured per browser and on large scenes (about 5).
15. A template edit keeps objects, a script edit re-creates each once (about 3).

What the audit argues for the design:

- It supports the renderless decision. About 45 answers are attach, ownership, HMR and reactivity rules that the renderless pieces meet by construction, and most context, fragment, unmount-order and `v-if` defects come from the custom renderer boundary the design does not have.
- It argues against a generic prop layer. About 15 issues are answered by having no prop mapping at all, so task 2.2 adds none, and the API is not TresJS's shape with its names removed.
- It qualifies what the package is. About 90 answers are the canvas's and the loop's contract (context, render policy, sizing, renderer, loop, camera, teardown). If task 2.2 designs only the attach composable, it misses most of what the audit asks for.
- It qualifies "per-frame values are plain mutations". The reactive-and-imperative mix fails upstream, and a maintainer calls it fundamental, so the rule that no template reads a per-frame value needs a test in 2.3, not only this text.
- It widens the pilot's first risk. The render policy answers about 15 issues, so the owed-frame, mode-switch and asset-load tests belong before the pilot's captures, not only the manual mode.
- Pointer picking stays out. About 30 in-scope rows are not applicable because no scene picks an object. That holds only while it stays true, and a scene that picks owes its own event design first.

Nothing in the audit argues against building the package. It argues that its scope is the canvas and the loop as well as the attach composable.

#### Shipped record

- **Bundle.** The package's own JavaScript, as `dist` builds it with `three` and `vue` external: 36 files, 23,759 bytes raw and 11,003 bytes gzipped. The record reads the converted scenes against the TresJS build of the same scenes, but bundle size is not a gate (see the done gate below).
- **Components.** The package ships nine single-file components over the composables (`api.md`), since the owner decided that the template is where a scene's hierarchy is written. Their suite covers nesting under a group, `v-if`, a keyed `v-for`, a prop update that moves the same object, and a static scene that re-renders no component on a frame.
- **Defaults.** A bare `SceneCanvas` draws with WebGPU at the device's pixel ratio, in always mode, with its errors logged. The five hosts pass only what differs, so the renderer factory `createTresRenderer` has no remaining setting.
- **MUST rows.** Each of the 104 `MUST` rows of the [upstream audit](../../specs/vue-threejs-headless/upstream/design.md) is named by a test or carries a reason there: 79 by a test, 25 by a reason.
- **Regression proof.** Each fix is shown to fail its test with the fix reverted: the camera's attach aspect, the loop's isolation and report-once, the pause's delta, the zero-size box, the pixel ratio, the `createRenderer` error, the renderer cleared after a failed init, the draw stack, the content-box first size, the observer's disconnect, the camera's shallow reference, and the frame entry of a function registered twice.
- **Conversion rule.** No tag-for-tag translation. Each batch redesigns its userland scene on the new components, since the Genshin scenes dogfood the package. An awkward spot is fixed in the package when a second caller would hit it, and the parity captures and the frame-time and bundle gates guard the behaviour.

#### Pilot record

The pilot converts `Props/Fixture` to the template in [`api.md`](api.md), and it lands with this record as batch B1 (task 2.4). Its gates are read on the converted tree against the TresJS build of the same commit, in one session. The committed file holds the template, the clear alpha and tone mapping as props, and the YXZ pose converted to an XYZ rotation through a quaternion. The parity bench reads the scene's renderer, so each build publishes it through a bench-only line that is never committed, on the TresJS build and the converted build alike.

- **Captures: hold on the landed tree.** `scenes compare` reads LoginScreen 0.0000 percent (bound 0) and PropsFixture 0.0000 percent (bound 0, no pixel differs) on every run. WorldScreen is not changed by the pilot, and its runs differ on the unpinned sky clock, which task 1.6 owns: 0.3434 percent (bound 0.5) before the rebase onto the Vapor option, and 0.6873 then 0.1746 percent on the rebased tree, so one of the two rebased runs read past its bound with no change to the world. The package holds the two fixes the pilot needed: a piece with no `isVisible` prop is drawn, and the canvas's clear alpha and tone mapping are set as props, which the fixture sets.
- **Frame time: holds on the median.** [`Index.frameTime.md`](../../../packages/genshin-world/src/components/Props/Fixture/Index.frameTime.md) records five paired runs per build on the landed tree. The TresJS build's medians are 0.20, 0.20, 0.20, 0.20 and 0.30 ms, and the converted build's are 0.20, 0.30, 0.20, 0.30 and 0.20 ms. Each build's median is 0.20 ms. The converted build's mean is 0.02 ms above, one 0.10 ms step in two pairs, and below in one, which is as fine as the measure reads. After the rebase onto the Vapor option, five more runs of the converted build read 0.20, 0.20, 0.20, 0.20 and 0.30 ms, the same median and mean as the TresJS build.
- **Bundle: recorded, not gated.** `scenes size` on the built `genshin-world` dist reads the scene code at 345,875 bytes gzipped before and 345,034 after. That fall is the walk's, not a saving: Props no longer imports TresJS, so it leaves the importers. Per built file, gzipped on its own, the Props module grows from 841 to 1,091 bytes (1,924 to 2,534 raw). It also reaches package code it did not before: bundled with `vue` and `three` external, the six components the fixture uses come to 4,793 bytes gzipped (13,707 raw), and the whole barrel to 5,040. TresJS stays for Login, World and Character, so none of that is offset. The Props chunk grows by about 5,000 bytes gzipped, about 1.5 percent of the scene code. The cause is the package's own runtime (the canvas, the renderer factory, the loop and observer, the registry and the composables), which the fixture did not carry through TresJS. The bundle is no longer a gate. While TresJS stays, the package adds code and removes none, so no conversion can pass a bundle gate until the last importer leaves, and the walk of importers moves the number without a saving of its own. The figure stays in the record, and the owner reads it.
- **The TresJS failures.** None of the named failures is exhibited by this fixture as the parity page draws it: it sets its camera, lights and mesh once, at a fixed 1920 by 1080 box, with no resize, zero-size box, pixel-ratio change, failed init, shadows or `lookAt`. So no TresJS-failing test is added for it. The named tests stay on the package's suite.
- **Error event: none.** `SceneCanvas` logs a failure by default, and the parity page reports the console and `pageerror`. The fixture needs no event and no other host names one, so none is added (`api.md`, open question 7).
- **Vue 3.5 at the pilot.** The components use `defineProps`, `withDefaults`, `useTemplateRef` and `inject`, checked against Vue 3.5.47. The catalog has since moved to the 3.6 release candidate (the Vue pin commit), so the components are checked on that line before any pilot gate is read again. Vapor is phase 4 and is not used. The `visible` defect is Vue's own rule: an absent `Boolean` prop is cast to `false` (`vue`'s `resolvePropValue`).
- **The test-utils preview, option on (task 2.4's Vapor run).** The package's suite on the reshaped tree, with the Vapor compile option on in `vitest.config.ts` and `@vue/test-utils` pinned to the head of [vuejs/test-utils#3065](https://github.com/vuejs/test-utils/pull/3065) (`bdda8a2`) through its pkg.pr.new preview. Option off on the same preview: 75 of 75 pass. Option on: 17 of 75 fail, every one with `Mount Vapor components with experimentalVapor: true`, so the suite does not mount. With `experimentalVapor: true` on the five direct canvas mounts, 15 of 75 fail, every one with `Vapor mounting does not support: slots`. The 15 pass `slots` to a native Vapor root, which the PR does not support, so each needs a compiled Vapor test parent. That rewrite is not made here. The option stays off and the preview is reverted, since nothing uses it.
- **What the package lacked.** A `visible` default, now fixed. Its canvas defaults (transparent, untone-mapped) differ from TresJS's, which the host sets. A transform in XYZ order where the pose is YXZ, which the fixture converts through a quaternion, the captures holding. `createTresRenderer` stays for the other scenes until phase 3.

#### Batch record

Each conversion batch runs behind its gate, one at a time, and each batch that lands or stops records its numbers here.

- **B1, `Props/Fixture`: landed.** Its gates and numbers are the pilot record above.
- **B2, `Character/Scene` and `Character/Model`: landed, passed on the image gate.** No parity capture reads the model, so the gate is a screenshot taken before and after the conversion, from one scratch browser test that renders a real pack's model (Xilonen's) in the scene and is not committed. The two frames are pixel-identical: 0 differing pixels, a largest step of 0, and the amplified difference is black. The first converted run was not: the scene canvas cleared transparent, so the element's nebula showed behind the model where TresJS had cleared it opaque, a visible difference. The canvas now sets `clear-alpha` to 1, as the other hosts do, and the frames match. The model's `isUnmounted` flag is gone: a model that arrives after its character has gone is disposed by the scope's own disposal, which closes task 5.4's Character clause.
- **B3, `Login/Screen`, `Login/Scene` and the post pipeline's host: landed, accepted under the batch gate.** The conversion is the one measured under Largest-scene below, with three repairs the fixed harness showed it needed. The canvas wrapper takes its box from the screen, since the package sets the wrapper's position inline, so the screen gives it `height` and `width` of 100 percent. The renderer is the engine's own through `createSceneRenderer`, a new file, while the other scenes keep the TresJS factory until B10. `usePostPipeline` takes the host's camera, renderer, scene and draw, so the World's chain keeps reading TresJS through `usePostChain` until B9a. On the patched tree `LoginScreen` reads 0.0408 percent mean of full scale against its bound of 0, with 11.80 percent of pixels differing and a largest per-pixel step of 152 levels. Its capture is byte-identical to the frame the batch gate was judged on (sha256 `82fe30c2`), and the untouched build's frame is the baseline (`f4a2397e`). `PropsFixture` reads 0.0000 and `WorldScreen` 0.0074, in bound. The control-spread clause of the batch gate is not met, since the untouched tree reads 0.0000 in five of five runs, so B3 passes on the image clause alone: the converted and untouched frames read the same picture at normal view, and the difference, amplified, sits on star glows and silhouette edges. **Known item to re-look at:** the 152-level step on those star glows and silhouette edges.
- **B4, `apps/web` Visual/Gem: landed, passed on the image gate.** The gem has no parity reference, so the gate is a browser screenshot of the About page, taken before and after the conversion by a scratch Playwright capture of the dev server and not committed. The gem's rotation runs off the clock, and its clock starts at the frame its canvas mounts, which lands on a different step each run, so two captures of the unchanged page differ on 19.8 percent of pixels. The harness holds the pose instead: both trees set the gem's rotation to one constant for the test, and the live rotation is restored after. Two captures of the unchanged tree taken that way differ on 4.4 percent of pixels, at a mean of 0.015 percent and on the edges only, and read the same colour statistics. The first converted run was darker than TresJS: its lit faces covered 56 percent of the gem against 80 percent, and its mean colour was 11 to 18 levels lower. The cause was the canvas's tone mapping. TresJS defaults to ACES filmic and the package's canvas defaults to none, so the Gem passes `tone-mapping` ACES filmic. With it, the frames read a mean colour of 74.4, 177.4, 119.5 against 74.8, 177.9, 119.9, lit faces 80.0 against 80.3 percent, and bounding boxes within one pixel; 6.88 percent of pixels differ, at a largest step of 136 and a mean of 0.12 percent. The amplified difference is outlines along the silhouette and the facet edges only, the anti-aliasing TresJS applies by default and the package's default renderer does not, and it is not visible at normal view. The live rotation runs from the first frame in the package and from the mount in TresJS, a constant phase of one frame, about one degree. The batch also removes `@tresjs/cientos` (task 6.3), since the gem was its last user in `apps/web`.

### Largest-scene measurement

The pilot's smallest scene cannot show amortisation, so the largest scene that converts alone was converted in a scratch worktree and measured. It is `Login/Scene`, with its canvas in `Login/Screen` and a registered capture. The figures below are that measurement, taken before the batch landed as B3 (see the batch record above).

- **Lines.** The scene file goes from 627 to 637 (script 575 to 608, template 49 to 26), and the screen from 223 to 231. Together 850 to 868: the template shrinks, while the script grows with the towers' copies, the per-frame field of view and the context reads.
- **Captures.** `LoginScreen` reads 0.0408 percent mean of full scale against a bound of 0, with 11.80 percent of pixels differing and a largest step of 152 levels. It fails. One step more or fewer moved the difference to 0.0291 percent (31 steps) and 0.0285 percent (29 steps), so it is not a one-frame offset in the glide, and its cause is not isolated. The untouched build's still is byte-identical to the committed baseline. `PropsFixture` is unchanged, and `WorldScreen` reads 0.1045 percent against 0.5 after its post chain is kept on TresJS.
- **Frame time.** `LoginScreen`, five idle runs each, medians: untouched 3.70 ms (runs 3.70 to 3.80), converted 3.40 ms (runs 3.40 to 3.50). Both draw 119 calls in 20 passes. The runs were not interleaved, and one converted run had a 6.5 ms main-thread frame. It is not worse, so it passes.
- **Bundle.** The set-wide size reads 306,494 bytes gzipped against 345,875, but that is the walk's: the Login modules leave the reach from TresJS importers (798 to 727 modules) and stay in the bundle. The TresJS packages reached stay at 34,524 bytes, since other scenes import them. The package code Login reaches is 2,846 bytes gzipped with `@esposter/shared` external, and 4,779 with it bundled, against the pilot's 4,793. The gate fails by construction while TresJS stays: the package adds code and removes none. Login's own module delta was not re-measured against a per-file baseline.
- **Amortisation.** Scenes sharing the package are Login, Props, World, Character and the Gem scene in `apps/web`. The whole minified barrel is 3,284 bytes gzipped with the shared package external, and 5,226 bundled. TresJS leaves once the last scene converts: 34,524 bytes gzipped in `genshin-world`, plus the `tresjs-nuxt` module and the `apps/web` TresJS bytes, neither built here. In `genshin-world` alone that nets about 29,000 to 31,000 bytes gzipped at full conversion, against 3,000 to 5,000 bytes of package cost in the mixed period.

Verdict: continue the program, for the amortised saving. The Login conversion landed as B3 under the image clause of the batch gate, and its pixel-difference cause is not isolated: it is the known item in the batch record.

### Phase 3: convert the rest, then replace TresJS

The remaining scenes convert to scene pieces, the apps/web Visual/Gem scene among them, since it is the consumer outside `genshin-world` that gives the package its second consumer. The done gate below is read before anything is removed. Once it passes and no file imports a TresJS package, TresJS is replaced under the [dependency absorption flow](../../specs/architecture/dependency-admission/design.md) from its residue sweep onward: the audit already ran in phase 2, so the call sites are on the new form, no alias is left, and the verification runs.

### The done gate

The change is done when the scene layer is judged on four measures, and not on bytes. Each is read against the TresJS build of the same converted scenes where a comparison applies:

- **Parity.** Every converted scene's parity captures are unchanged against its baseline, as `genshin-parity` reads them.
- **Frame time.** The median frame time of the converted scenes, measured beside the TresJS build on the same machine.
- **No TresJS import left.** No file imports a TresJS package once the last scene converts.
- **Vapor-only end state.** The package and every scene it hosts compile as Vapor, and the client bundle holds to the Vapor-only render mode (`vueRendererCheck.ts`).

Bundle size is recorded in the [bundle size record](../../specs/architecture/bundle-sizes/design.md) and is not a gate: the walk of TresJS importers moves it without a saving of its own. A measure that misses stops the replacement, and its cause is recorded here, as the pilot gate does. Phase 3's task records each number in this design.

`tresjs-nuxt` is published to npm. Its removal from the repository is a deprecation on npm, by the owner's hand, never an unpublish from a session, following the file-organization skill's npm lifecycle.

### The scene set and the measures today

Wave 1 records the TresJS build's numbers before any scene changes, so phases 2 and 3 read them against the same measures. The scenes are the three screens on the parity page that render through TresJS: `LoginScreen`, `PropsFixture` and `WorldScreen`. Two TresJS consumers have no parity screen and sit outside the set: `Character/Scene`, and the `apps/web` Visual/Gem scene.

`genshin:parity scenes` runs three measures on them:

- **Captures** (`scenes write`, `scenes compare`). Each scene is shot on the faked clock and compared with its own baseline, from the same build. `LoginScreen` and `PropsFixture` hold to 0 percent mean difference: no pixel differed from the baseline in any of the last three compares, and the last compare's files match the baseline byte for byte. `WorldScreen` holds to 0.5 percent: its runs differ by about one 8-bit level a pixel on average, 0.09 to 0.14 percent mean over 40 to 52 percent of pixels in those compares. Its cause is not found. Seeding the random source, with the frame wait already in place, narrowed its run-to-run difference from 0.26 to 0.08 percent mean. A wait for the terrain workers' answers made each capture several minutes long and did not reduce the difference, so it was removed. Untested candidates are time read outside the faked clock by the sky and clouds, and the order terrain tiles arrive in. The bound is derived from the recorded runs: the seeded runs sit at 0.06 to 0.14 percent mean, the pinned runs at 0.057 to 0.071, but one unpinned run reached 0.56 when the sky's time of day moved. The bound therefore stays at 0.5 rather than tightening. Pinning the time of day changes the baseline, and the measured pins and what remains are in "The WorldScreen capture's variance" below.
- **Frame time** (`scenes bench`). The median of 600 frames on the real clock, at 1920 by 1080 on the parity page, after a three-second warm. `LoginScreen`: 4.4 to 4.5 ms (222 to 227 fps), its main thread busy 4.4 ms a frame. `WorldScreen`: 15.8 to 15.9 ms (63 fps), its main thread busy 16.1 ms a frame, so the world is held up on the CPU. `PropsFixture` is benched on both builds, in its [`Index.frameTime.md`](../../../packages/genshin-world/src/components/Props/Fixture/Index.frameTime.md). The `LoginScreen` and `WorldScreen` figures are unrecorded: no `*.bench.md` holds their environment, so they are not a gate's reading until the bench is rerun and its record committed. The world's streamed content is not settled after three seconds: one sample drew 121 calls where the settled samples draw 213 and read 30.7 ms, so phase 3 needs a settled warm before it compares the world's frame time.
- **Bundle** (`scenes size`). The gzipped bytes of the built modules that import TresJS and what they reach, from `genshin-world`'s dist: 345,875 bytes in 798 modules, from 29 importers. The TresJS packages they reach add 34,524 bytes, so the scene code with TresJS is 380,399 bytes.

The frame-time measure runs on the real clock, since a faked `performance.now` would zero its intervals, so its fixed inputs are the fixture's camera and the same warm for every run.

## Decisions

- **The package ships components as well as composables.** A headless package that ships no component was the argument for composables alone, and the owner dropped it: the whole point of Vue is the template, where the hierarchy is written by nesting, so the scene pieces are single-file components over the composables. Renderless components are still headless.
- **Every default is the best one for the common case.** A host states only what differs from the WebGPU renderer, always mode, the device's pixel ratio and console errors, the settings the five hosts share.
- **Renderless single-file components, with a composable that attaches the object.** The piece keeps declarative markup, `v-if` and `v-for`, and the composable does the attach and the removal. Rejected: custom elements standing in for the three objects. Reading the 3.6 release candidate's source, a Vapor template clones its element from an inert template and sets each prop by `key in el`, so while the element has not upgraded an array prop becomes an attribute string; a move fires disconnect and connect; and delegated events reach the document, not the element. The upgrade timing was not tested in phase 0, since no custom element was built, so it stays unconfirmed.
- **No custom compiler of our own.** Rejected: a compiler that emits the scene, because it would have to be kept in step with Vize's five jobs on every Vue release.
- **Not waiting for a Vapor custom renderer.** Rejected: waiting, because the 3.6 release candidate has no renderer hook and no proposal for one was found in the Vue repository. The scene pieces need no renderer, so they do not wait on one.
- **Not moving to SolidJS with solid-three.** Rejected: a rewrite of the scene in another framework, and solid-three's own README says it is early development and not yet ready for production use.
- **Not imperative-only scene code.** Rejected: dropping the markup, because the declarative tree is the form that reads and writes best, for people and for AI agents, and every scene piece already maps to one part of it.
- **Per-frame values are plain mutations.** A frame writes to three.js objects and uniforms in the loop. A template never reads a value written per frame, so a frame does not re-render a component.
- **The engine stays free of Vue.** `genshin-engine` imports no Vue and no TresJS package, and the Vue layer lives in `vue-threejs-headless`. Rejected: the scene pieces inside `genshin-engine`, which would break that rule, and inside `genshin-world` alone, which would leave the attach rule without a second consumer to hold it to.
- **Disposal follows ownership.** A piece disposes what it created and never a resource handed to it. Rejected: the current pattern of each component disposing whatever it touches, which is how a shared geometry gets disposed under a live user.
- **A missing parent throws.** A piece mounted with no parent object throws a named error. Rejected: attaching to nothing, which fails silently, the same way a null instance did in the Vapor work this change builds on.
- **Only what the repo uses.** The package builds the features a scene in this monorepo calls today. Rejected: matching what TresJS offers to its other users, which is surface to maintain that no scene here would exercise.
- **A redesign, not a port.** The package's API is designed from the audit and the phase 0 probes. Rejected: porting TresJS's API, because its shape serves its own renderer internals and its older users, and its defects would carry across with it.
- **No TresJS compatibility.** Rejected: an alias or adapter layer that keeps TresJS names working beside the package, which is compatibility debt. Call sites move to the new form in the change that replaces them, as the no-compatibility-debt rule requires.
- **Vapor-first, and independent of render order and reload.** The API assumes no VDOM: no render functions and no VNode slot types. It does not rely on a parent tearing down before its children, which the phase 0 Vapor probe found reversed, or on an instance surviving a template hot reload, which Vapor does not keep. It runs on the locked Vue line until Vapor is stable, and phase 4 stays deferred.
- **Done is measured.** Rejected: calling the layer finished when the scenes convert, since the bar is measurably better on the named measures of the done gate.

## Key files

| File                                                               | Role                                                                                                                     |
| :----------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/components/Login/Scene/Index.vue`      | the login scene, whose door and camera moved into the render loop in phase 1                                             |
| `packages/genshin-world/src/components/World/Session/Index.vue`    | the world's composition root, split in phase 1                                                                           |
| `packages/vue-threejs-headless/src/composables/useSceneOwned.ts`   | the one ownership-and-disposal composable, which every converted piece calls through the package                         |
| `packages/genshin-world/src/services/scene/createSceneRenderer.ts` | the engine's renderer on a scene canvas, with the power preference the TresJS factory set; the converted scenes take it  |
| `packages/genshin-world/src/services/scene/createTresRenderer.ts`  | the custom renderer hook, which delegates to `createSceneRenderer`; removed with TresJS in phase 3                       |
| `packages/genshin-world/scripts/tres/tresCustomElements.ts`        | the element list the Vize compiler reads for the TresJS tags, removed in phase 3                                         |
| `packages/genshin-world/parity/main.ts`                            | the parity harness that provides the witness and the scene context the captures read                                     |
| `scripts/src/services/genshinParity/scenes/`                       | the scene set: its captures against a baseline, the frame-time bench and the bundle size, run by `genshin:parity scenes` |
| `scripts/src/services/genshinParity/shared/openParityPage.ts`      | the faked clock's frame wait and seeded random, shared with the motion pass                                              |
| `packages/genshin-engine/package.json`                             | the engine whose no-Vue rule this change keeps                                                                           |
| `packages/tresjs-nuxt/src/module.ts`                               | the published Nuxt module that registers every TresJS component, deprecated in phase 3                                   |
| `packages/tresjs-nuxt/src/runtime/TresCanvas.client.ts`            | the canvas wrapper the renderer is entered through, replaced by ours in phase 3                                          |
| `apps/web/configuration/modules.ts`                                | the module list that registers `tresjs-nuxt` and the element list                                                        |
| `apps/web/app/components/Visual/Gem/Index.client.vue`              | the consumer outside `genshin-world`, the headless package's second consumer                                             |
| `apps/web/app/components/Visual/Gem/Controls.vue`                  | the gem's orbit controls as a scene piece, driving the canvas's camera each frame                                        |     |

## Notes

- The phase 0 table is the authoritative list of TresJS features. The counts in this page are magnitudes, and the table replaces them when phase 0 ends.
- A scene piece renders a comment placeholder and no element, so it adds nothing to the page's DOM and nothing to the accessibility tree.
- Nothing here changes a player's view. The gates are the parity captures, the frame time and the bundle, and a phase whose gate fails records its cause here rather than being adjusted to pass.

## Design review

The earlier pass was judged, not restarted. Its phases, gates, the audit and the probes stand. What the review changes is the package's API, the order of the removal, and a few statements the code no longer supports. Each item below names what it removes or what mistake it makes impossible. An item that does neither is in the rejected list.

### Verdicts per package

| Package                      | Verdict                           | Evidence                                                                                                                                                                                                                        |
| :--------------------------- | :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `vue-threejs-headless`       | reshape, same name and place      | the weaknesses below; zero consumers outside its own suite, so the reshape costs no caller                                                                                                                                      |
| `tresjs-nuxt`                | delete, last in the path          | `src/runtime/TresCanvas.client.ts` wraps `@tresjs/core`; `src/module.ts` only registers TresJS names; `apps/web/configuration/modules.ts` and `knip.config.ts` name it                                                          |
| `genshin-engine`             | keep                              | no `vue`, `@vue` or `@tresjs` import among its sources; its only dependency is `three-mesh-bvh`, with `three` a peer; its index re-exports about five hundred lines, which knip covers                                          |
| `vue-phaserjs`               | keep; its teardown is a follow-up | `vue-phaserjs` has twenty-two renderless components and hand-written unmount teardown at `src/components/Scene.vue` and `src/components/Game.vue`, the class the scene pieces removed; a review of it belongs to its own change |
| `vue-canvas-frame-headless`  | keep                              | four source files, four importers outside the package                                                                                                                                                                           |
| `vue-pdfjs-headless`         | keep                              | thirty-nine source files, about twenty-three importers                                                                                                                                                                          |
| `vue-grid-layout-headless`   | keep                              | about forty source files, about thirty importers                                                                                                                                                                                |
| `vue-editor-layout-headless` | keep                              | about forty source files, about thirty importers                                                                                                                                                                                |
| `vue-block-editor-headless`  | keep                              | about one hundred seventy source files, about four hundred importers; the widest consumer, and its index re-exports every file, a per-export review is a follow-up                                                              |
| `vue-survey-engine-headless` | keep                              | about two hundred source files, about one hundred ninety importers; its index re-exports every file, the same follow-up                                                                                                         |

The other `vue-*` verdicts rest on their size and their importers. No per-export review was run on them in this pass, and none is claimed.

### The weaknesses in `vue-threejs-headless`

- **Two ownership paths.** The package disposes through the `owned` option (`src/internal/services/ownSceneResources.ts`, with `disposeSceneOwned.ts`). genshin-world already has the other, `useOwnedResources` (the genshin-world composable "packages/genshin-world/src/composables/useOwnedResources.ts"), which also disposes a resource created after its scope has ended. The package path has no such rule.
- **A pass-through composable.** `src/composables/useSceneObject.ts` only forwards `attachSceneObject`, and the attach composables repeat the call (`useSceneCamera.ts`, `useSceneGroup.ts`).
- **Transform wiring repeated in five components**: `SceneGroup.vue`, `SceneMesh.vue`, `SceneObject.vue`, `SceneDirectionalLight.vue`, `ScenePerspectiveCamera.vue`.
- **A frame callback gets no camera.** `src/models/SceneClock.ts` carries time only. The genshin-world pieces read the camera through `useTres()` (about twenty call sites) and guard it (about thirteen guard lines, for example `World/Water/Index.vue`).
- **A late load is handled by hand.** `packages/genshin-world/src/components/Character/Model/Index.vue` keeps an `isUnmounted` flag and releases a late arrival with a manual branch.
- **A box ignores a changed size.** `src/components/SceneBoxGeometry.vue` builds the geometry once, and its comment says "a new size is a new key", which leaves a changed prop silently drawn at the old size.
- **Boolean props against the repo rule.** `src/models/SceneTransform.ts` types `visible?: boolean | undefined` with a default of true (`SceneGroup.vue`), and `src/components/SceneCanvas.vue` types `shadows?: boolean`. The `vue-component-patterns` skill types a default-true prop as `?: false | undefined`, and prefixes booleans with `is`.
- **Single-use internals.** `src/internal/services/createSceneRegistry.ts` has one caller (`src/composables/useSceneCanvas.ts`), and `src/internal/models/SceneLoop.ts` types one implementation.
- **Docs drift.** The package README says the canvas host "renders only its `<canvas>`", but `src/components/SceneCanvas.vue` renders a wrapper `div`, which `api.md` describes.

Kept: the renderless components, the named errors, one registry per canvas, idempotent teardown (`useSceneCanvas.ts`), and the synchronised renderer release (`useSceneCanvas.ts`).

### Proposed changes

- **P1, one ownership path.** Move `useOwnedResources` into the package as `useSceneOwned()`, which returns `own`, with its scope-ended rule. Delete the `owned` option with `ownSceneResources.ts`, `disposeSceneOwned.ts` and `SceneObjectOptions.ts`. The 112 `own(` call sites in genshin-world keep their signature. Removes about twenty lines net and one disposal mechanism. Makes a resource created after its piece has unmounted, and so never released, impossible.
- **P2, the transform rides on the attach.** `useSceneObject(object, transform?)`, `useSceneGroup` and `useSceneCamera` take an optional transform getter, and `useSceneTransform.ts` with its test goes. Removes about forty lines of composable and test, and the two-call pattern in five components. Makes a piece that attaches an object and leaves its transform unapplied impossible.
- **P3, the camera rides in the clock.** `SceneClock` gains `camera: PerspectiveCamera | undefined`. A frame callback no longer needs `useTres` or `useLoop`. Removes about forty lines of imports and bindings across the nineteen call sites. The guards stay only where a camera can be absent.
- **P4, a late object attaches on arrival.** `useSceneObject` accepts an object, or a ref or getter that yields one or nothing. It attaches when a value arrives, swaps and releases the one it replaces, and releases a late arrival at once through P1. Removes the `isUnmounted` branch at `Character/Model/Index.vue` and the template `v-if`s that gate a `primitive`, about six. Makes a model that outlives its piece, and so leaks, impossible.
- **P5, a box follows its size.** `SceneBoxGeometry` rebuilds its geometry when a size changes and releases the one it replaces. Makes a silently ignored size impossible. Net about six lines added.
- **P6, inline the single-use internals.** `createSceneRegistry` is inlined into `useSceneCanvas`, and the `SceneLoop` type moves to `internal/models/SceneLoop.ts` beside `SceneRegistry`, since an interface lives in `models/`. Removes a file and about twenty lines.
- **P7, booleans to the repo rule.** `visible` becomes `isVisible?: false | undefined`, and `shadows` becomes `hasShadows?: true | undefined`. Makes passing the default impossible. The package has no consumer yet, so the rename costs no call site.

### The wiring, current beside proposed

The current shape is `Quest/Beam/Index.vue`, which is in the TresJS world and not yet converted:

```ts
const { camera } = useTres();
const { onBeforeRender } = useLoop();
const { own } = useOwnedResources();
const beamGeometry = own(new CylinderGeometry(QUEST_BEAM_RADIUS /* ... */));
const beamMaterial = own(new MeshBasicMaterial({ blending: AdditiveBlending /* ... */ }));
const isVisible = ref(false);
const beamPosition = computed((): [number, number, number] => [position.x, 0, position.z]);
onBeforeRender(() => {
  const activeCamera = camera.value;
  if (!activeCamera) return;
  isVisible.value = Math.hypot(/* ... */) >= QUEST_BEAM_MIN_DISTANCE;
});
// template: <TresMesh :geometry="beamGeometry" :material="beamMaterial" :position="beamPosition" :visible="isVisible" />
```

The proposed shape, with P1 to P3 and the frame's visibility written to the object rather than to a ref:

```ts
const { own } = useSceneOwned();
const beam = new Mesh(own(new CylinderGeometry(QUEST_BEAM_RADIUS /* ... */)), own(new MeshBasicMaterial({/* ... */})));
useSceneObject(beam, () => ({ position: [position.x, 0, position.z] }));
useSceneFrame(({ camera }) => {
  if (!camera) return;
  beam.visible = Math.hypot(/* ... */) >= QUEST_BEAM_MIN_DISTANCE;
});
// template: <template></template>
```

What the author no longer writes: the `useTres`, `useLoop` and `useOwnedResources` imports, the camera binding, the `isVisible` ref and its template binding (a per-frame Vue write, which the frame rule forbids), the position `computed`, and the mesh element. Disposal is still one `own()` per resource the piece creates, and nothing on unmount. Mounting is one `useSceneObject` call. Per-frame registration is `useSceneFrame`. Loading, for a model that arrives late, is P4.

### Rejected

- **A generic `SceneLight` with a `kind` prop** replacing the ambient and directional pieces. It saves about ten lines and needs a discriminator that picks a class, a generic prop layer that rule 4 of the audit refuses.
- **Composables for `SceneBoxGeometry` and `SceneStandardMaterial`.** The two pieces are the mesh's parts, and a template part is the hierarchy the component form exists for. A composable would make the same two calls, so it removes nothing.
- **A Genshin `GenshinCanvas` wrapper** that sets the Windows power preference. The `createRenderer` prop on `SceneCanvas` takes that setting from each host, so the wrapper would be a second canvas host and a layer with no removal.
- **A shared renderless-piece package for Phaser and three.js.** Both engines hold different object models and each has one consumer, so the admission rule refuses a shared package.
- **A loading helper with a pending state beyond P4.** The one late loader is `Character/Model`, which P4 serves, so no pending-state helper has a second caller.
- **Keeping both ownership paths.** This is the status quo, rejected by P1, since two mechanisms let a resource be released twice or never.
- **Porting `useGLTF` and `useTexture` into the package.** Phase 3 converts the one consumer that uses them, to three's own loaders, so the package gains no loader.

`useSceneFrameDrawn` is kept, since its planned callers are the login scene and the Gem scene's `onRender`, as the removal table names them.

### The ordered removal of TresJS

The batches are those of [the API sketch](api.md). Each batch converts every caller of what it replaces in one commit, as the no-compatibility-debt rule asks. The exact counts below are the ones measured on the review's commit.

| Step | What it converts or removes                                                                                                                                                                   | Counts at the review's commit                             |
| :--- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------- |
| 0    | The package reshape P1 to P7, then the pilot B1 passes its two gates                                                                                                                          | the reshape is the task section 5                         |
| B1   | `Props/Fixture/Index.vue`                                                                                                                                                                     | 1 file                                                    |
| B2   | `Character/Scene/Index.vue`                                                                                                                                                                   | 1 file                                                    |
| B3   | `Login/Screen/Index.vue`, `Login/Scene/Index.vue`, `composables/usePostPipeline.ts`                                                                                                           | 3 files                                                   |
| B4   | `apps/web` Visual/Gem: `Index.client.vue`, `Scene.vue`, and the new `Controls.vue`                                                                                                            | 2 files                                                   |
| B5   | `World/Session/Index.vue`, `World/Session/Canvas/Index.vue`, `models/world/WorldCameraOptions.ts`                                                                                             | 3 files                                                   |
| B6   | `World/Terrain`, `Water`, `Weather`, `SightTrails`, `Plants`, `Grass`; `composables/useTerrainReceive.ts`                                                                                     | 7 files                                                   |
| B7   | `World/Landmark/Tree`, `Critter`, `Wildlife`                                                                                                                                                  | 3 files                                                   |
| B8   | `World/Character`, `World/Enemies`, `World/FreeCamera`                                                                                                                                        | 3 files                                                   |
| B9a  | `World/Windrise`; eight composables: `useAreaWeather`, `useFloatingOrigin`, `useRegionData`, `useResidentSpots`, `useSceneReady`, `useSheerCold`, `useSky`, `useSunShadow`                    | 9 files                                                   |
| B9b  | `Quest/Beam/Index.vue`, and the `Fishing` pieces and the other `primitive`-only files, which hold no TresJS import                                                                            | 1 file with an import; 28 files use `primitive`, 46 lines |
| B10  | `services/scene/createTresRenderer.ts` (four components import it), `packages/genshin-world/scripts/tres/tresCustomElements.ts` and its test                                                  | 2 files                                                   |
| B10a | the `customElements` options in `packages/genshin-world/tsdown.config.ts`, `vitest.browser.config.ts` and `apps/web/configuration/modules.ts`                                                 | 3 files                                                   |
| B10b | done with B4 (task 6.3)                                                                                                                                                                       | none                                                      |
| B10c | `apps/web/configuration/modules.ts`, `apps/web/package.json`, `knip.config.ts` (the `tresjs-nuxt` ignore and entry)                                                                           | 3 places                                                  |
| B10d | `packages/tresjs-nuxt` (10 source files and its tests and CHANGELOG), `openspec/specs/tresjs-nuxt/`, and the `tresjs-nuxt` entry in `scripts/src/workspace/packages/buildPackages.bench.json` | 1 package                                                 |
| B10e | the `@tresjs/core` catalog pin in `pnpm-workspace.yaml`, then `pnpm i` as a `chore(deps)` commit                                                                                              | 2 places                                                  |
| B10f | the owner deprecates `tresjs-nuxt` on npm, never an unpublish                                                                                                                                 | by hand                                                   |

The genshin-world TresJS importers at the review's commit: 33 non-test files import or name a TresJS symbol (`useLoop` in 23 files, `useTres` in 19, `TresCanvas` in 5, `isWebGPURenderer` in 5, `TresCanvasInstance` in 3, `TresRendererSetupContext` and `templateCompilerOptions` in one each). Their batches sum to those 33 files, and the Tres tags they hold are `TresMesh` (8 lines in 6 files), `TresGroup` (8 in 4), `TresBoxGeometry` (3 in 2), `TresCylinderGeometry` (1), `TresPlaneGeometry` (1), `TresMeshStandardMaterial` (4 in 2), `TresPerspectiveCamera` (2 in 2), `TresAmbientLight` (3 in 3), `TresDirectionalLight` (4 in 3) and `TresCanvas` (3 in 3). Step 7 is the check: `git grep` for `@tresjs/`, `tresjs-nuxt`, `<Tres`, `<primitive` and `customElements` finds only the history and the deprecated package's CHANGELOG.

Skills to sweep in the same batch as the removal: `genshin-engine` (its description names "TresJS components under components/Genshin", a folder that does not exist, and `references/package-boundary.md` and `references/world-package.md` name the Tres tags), and this change's own pages.

### Cross-change notes

- **The Vapor migration's pilot is this package.** Its phase 1 reads a bench and a bundle threshold on the package as it stands. The reshape P1 to P7 changes the package's bundle and API, so its baseline has to be taken again after the reshape, or its pilot waits for section 5. Its ten-percent bundle threshold also conflicts with the bundle rule above, which is recorded and not gated. That change is not edited here.
- **The package's spec area describes the `owned` option.** Its "Ownership and teardown" section in `openspec/specs/vue-threejs-headless/scene-pieces/design.md` changes when P1 lands, in the same change.

## Sources

- The Vue core releases page, for the 3.6 line's release candidate and the absence of a stable 3.6 release at the time of this design.
- The Vue core repository's Vapor runtime, for the absence of a custom renderer hook in the release candidate.
- The TresJS repository's core package, for the renderer built with Vue's custom renderer and the peer range.
- The solid-three repository's README, for its stated maturity, and Solid's own site, for its no-virtual-DOM model.
- The npm registry's dist-tags for `vue` and `@tresjs/core`, for the release lines the catalog and the status read compare against.
