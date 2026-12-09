# Scene API: vue-threejs-headless

Task 2.2 of [the change](tasks.md). It designs the package's API from the [upstream audit](../../specs/vue-threejs-headless/upstream/design.md) (rules 1 to 15, and the MUST and CBC rows) and the phase 0 table in [the design](design.md). It is a redesign: no export is a TresJS name, and none re-exports or adapts one.

The package is composables and types with one entry, following the [headless package shape](../../specs/architecture/headless-package-shape/design.md). It ships no component, since no headless package in the repo does. A scene piece is an SFC in the app that renders nothing and calls a composable; `vue` and `three` are peers.

## Scope

Built: only what a scene in this monorepo calls. Render modes `always` and `manual`, because `on-demand` has no call site. Perspective cameras, because no orthographic camera is used.

Left out, no call site: on-demand render mode, orthographic cameras, pointer events and raycasting, `extend`, the `glsl` option, the cientos wrappers. Their audit rows are not applicable by scope, not by construction.

## Exports

| Export                    | Signature                           | Replaces (call sites)                                                                                                                                                                                                       | Audit rules, by construction |
| :------------------------ | :---------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- |
| `useSceneCanvas`          | `(canvas, options) => SceneContext` | `TresCanvas` in `Props/Fixture`, `Character/Scene`, `Login/Screen`, `World/Session/Canvas`, `apps/web` `Visual/Gem/Index.client.vue`; `useTres()` in 19 files; `TresCanvasInstance` in `models/world/WorldCameraOptions.ts` | 2, 3, 5, 6, 9, 10            |
| `useSceneContext`         | `() => SceneContext`                | `useTres()` in 19 files: a piece reads the renderer, scene, size or camera of the canvas above it, which the host provides                                                                                                  | 2, 6, 10                     |
| `useSceneFrame`           | `(callback) => void`                | `useLoop().onBeforeRender` in 21 files; the Session's `@before-loop`                                                                                                                                                        | 7, 9                         |
| `useSceneFrameDrawn`      | `(callback) => void`                | `useLoop().onRender` in `Login/Scene` and `Gem/Scene`; the Session's `@loop`                                                                                                                                                | 7                            |
| `useSceneDraw`            | `(draw) => void`                    | `useLoop().render` in `usePostPipeline.ts`                                                                                                                                                                                  | 3, 7                         |
| `useSceneObject`          | `(object, options?) => void`        | `<primitive :object>` in about 30 files; the mesh, geometry, material and light tags in `Props/Fixture`, `Realm`, `Quest/Beam`, `Rivers`, `Waterfalls`, `Login/Scene`                                                       | 1, 4, 10, 11, 15             |
| `useSceneGroup`           | `(group, options?) => void`         | `TresGroup` in `Landmark/Building`, `Offering`, `Pillar`, `Statue`, `Landmarks`, `Windrise`                                                                                                                                 | 1, 2                         |
| `useSceneCamera`          | `(camera, options?) => void`        | `TresPerspectiveCamera` in `Props/Fixture`, `Character/Scene`, `Login/Screen`, `World/Session/Canvas`, `Gem`                                                                                                                | 1, 8                         |
| `SceneParentMissingError` | `class extends Error`               | the silent `inject` miss of `TresJS` (issue 107)                                                                                                                                                                            | 2                            |
| `SceneCameraMissingError` | `class extends Error`               | the blank page with no camera (issue 190), reported through `onError`                                                                                                                                                       | 2, 9                         |
| `SceneNotReadyError`      | `class extends Error`               | a renderer read before its canvas is ready, where `useTres()` in setup read a context the TresJS canvas had not made yet; a read after teardown                                                                             | 2, 9                         |

`SceneNotReadyError` is the third named error: a renderer read before its canvas is ready, or after the host is torn down, and a canvas that never mounted.

Types exported with them: `SceneCanvasOptions`, `SceneContext`, `SceneSize`, `SceneClock`, `SceneFrameCallback`, `SceneObjectOptions`, and the `SceneRenderMode` value set (`Always`, `Manual`), whose type is `"always" | "manual"`.

```ts
export interface SceneCanvasOptions {
  // Called once, in the host's mount, with the canvas. The renderer's settings are set here and nowhere else
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  // Every failure: a failed init, a throwing frame, a missing camera, a canvas that never mounted. Required, so none is dropped
  onError: (error: unknown) => void;
  // Once, after the first drawn frame
  onReady?: () => void;
  // The device pixel ratio clamped to this range; absent, the device's own
  pixelRatio?: readonly [min: number, max: number];
  renderMode: MaybeRefOrGetter<SceneRenderMode>;
}

export interface SceneContext {
  advance: () => void; // manual mode: draws one frame once ready; ignored in always mode
  camera: ShallowRef<PerspectiveCamera | undefined>; // the most recently mounted camera still mounted; the package builds perspective cameras only
  isReady: Readonly<ShallowRef<boolean>>; // true once the renderer has initialised; the host mounts its pieces under v-if="isReady"
  readonly renderer: WebGPURenderer; // a getter: throws SceneNotReadyError before isReady, and after the host is torn down
  scene: Scene; // the root every top-level piece attaches to
  size: SceneSize; // plain fields, written on resize; read by frame callbacks, never by a template
}

export interface SceneSize { height: number; pixelRatio: number; width: number }
export interface SceneClock { delta: number; elapsed: number } // seconds: the time since the last frame, and since the first
export type SceneFrameCallback = (clock: SceneClock) => void;

export interface SceneObjectOptions {
  owned?: { dispose?: () => void }[]; // resources this piece created; disposed once when its scope ends. An entry with no dispose is skipped
}

export const useSceneCanvas: (canvas: Readonly<ShallowRef<HTMLCanvasElement | null>>, options: SceneCanvasOptions) => SceneContext;
export const useSceneContext: () => SceneContext; // a piece reads the context the host provides, and throws SceneParentMissingError with no canvas above
export const useSceneFrame: (callback: SceneFrameCallback) => void;
export const useSceneFrameDrawn: (callback: SceneFrameCallback) => void;
export const useSceneDraw: (draw: () => boolean) => void;
export const useSceneObject: (object: Object3D, options?: SceneObjectOptions) => void;
export const useSceneGroup: (group: Group, options?: SceneObjectOptions) => void;
export const useSceneCamera: (camera: PerspectiveCamera, options?: SceneObjectOptions) => void;
```

### The mount order: why the renderer is never read early

`useSceneCanvas` is called in the host's setup, when the canvas ref is still null, so it cannot create the renderer there. The construction is this, and it has no other path:

1. The host's setup provides the context with `isReady` false. Its `renderer` is a getter that throws `SceneNotReadyError`. No piece is mounted, since each sits under `v-if="isReady"`.
2. The host mounts its `<canvas ref>`. In its mounted hook the composable creates the renderer from the canvas, and when `renderer.isWebGPURenderer` is true it awaits `renderer.init()`. A failed init goes to `onError`, and nothing else runs.
3. A host torn down while `init()` is pending has its renderer disposed when `init()` settles, and no piece mounts and no frame runs. A host torn down while it is not pending disposes the renderer at once.
4. Otherwise `isReady` becomes true, and after `nextTick` every piece has set up with a renderer. The size is read from the canvas's parent, the observer is attached, and the first frame runs: drawn once in manual mode (the owed frame, with no timer), or the loop starts in always mode.

So every piece's setup sees a renderer, and a piece that reads one earlier gets the named error, never a renderer that does not exist yet.

### The pieces-only rule: why no composable runs in the host

`inject` cannot see a provide made in the same component. So a host that calls `useSceneCanvas` cannot call `useSceneFrame`, `useSceneFrameDrawn`, `useSceneDraw`, `useSceneCamera`, `useSceneObject` or `useSceneGroup` in its own setup. The rule is that every one of them is called from a scene piece, a child component rendered under the host, and a host's setup calls only `useSceneCanvas`. A call from a host's own setup finds no provider, and it throws `SceneParentMissingError`, so the rule is enforced rather than documented.

Rejected: an explicit `context` option on each composable, which gives a second way to bind a piece to a canvas, and a `parent` option for a host's own setup, which is the same escape under another name. The `parent` option is removed from `SceneObjectOptions`. The pilot's and the Session's fixed sets are child pieces, as the pilot already is.

### How each export is built

- **`useSceneCanvas`** calls `provide` in its host's setup for the context and for the scene root, which top-level pieces attach to. It creates the renderer in the host's mounted hook (the mount order above), awaits `init()` for a WebGPU renderer through `getResultAsync`, and sets `isReady`. The first frame runs after `nextTick`. A `ResizeObserver` on the canvas's parent sets the renderer size, the pixel ratio and every mounted camera's aspect in one callback, with no debounce, and draws in that same callback. A manual canvas draws its owed frame on ready and then only on `advance()`. Switching from manual to always hands the renderer the frame function, so the next animation tick draws the owed frame by construction, with no `advance()` call and no timer, which is what removes `useWorldCamera`'s `advance()` call and its TresJS 1487 workaround. A frame with no active camera draws nothing, and `onError` gets one `SceneCameraMissingError` until a frame draws. Teardown, in either order against its pieces, stops the loop, disconnects the observer, clears the frame and camera lists, and disposes the renderer, or leaves that to the init's settle when init is pending. State lives in the context and its registry, never at module scope, so two canvases share nothing.
- **`useSceneContext`** injects the context the host provides and returns it, so a piece reads the renderer, scene, size or camera of its canvas through it. With no canvas above, it throws `SceneParentMissingError`.
- **`useSceneFrame`** adds to a per-canvas list that runs in registration order before the draw. The clock is read once per frame and handed to every callback. Each callback is removed when its scope ends.
- **`useSceneFrameDrawn`** is the same list after the draw. It exists because two call sites read a frame that is already drawn (`Login/Scene`'s door, `Gem`'s spin).
- **`useSceneDraw`** replaces the default draw while its scope lives. It returns `false` when it drew nothing, and the owed frame then stays owed. This keeps the post pipeline's frame accounting.
- **`useSceneObject`** injects the parent object, the scene root under a canvas or the group above the piece, and throws `SceneParentMissingError` when there is none. It attaches the object in setup and detaches it in its scope's dispose, which then disposes each `owned` item that has a `dispose`, once. It never clones or rewrites the object it is handed, and it never disposes an object it does not own. A changed input re-creates the piece through a `key`, not through a patch.
- **`useSceneGroup`** is `useSceneObject` plus a provide of the group as the parent of the pieces beneath it. The provide is made in the group piece's own setup, so the group piece is not its own parent.
- **`useSceneCamera`** attaches the camera as `useSceneObject` does, adds it to the registry's camera list, and makes the last still-mounted camera the context's `camera`. At scope end it leaves the list and the previous camera becomes active again. Its frustum is set in its own script from its own props, and every mounted camera's aspect follows the canvas on resize.

## The audit rules, and what each construction does

| Rule       | Issues | Construction                                                                                                                                                                                                                                                                                                                                                         |
| :--------- | -----: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 ATTACH   |     25 | Attach in setup, detach in scope dispose, no clone, re-create by `key`, `renderOrder` set by the piece                                                                                                                                                                                                                                                               |
| 2 CONTEXT  |     20 | Per-canvas provide, made by the host and injected only by pieces (the pieces-only rule); no module state; `SceneParentMissingError` for no parent or a host's own call; `SceneNotReadyError` before the renderer exists (the mount order); no active camera is `SceneCameraMissingError` through `onError`, never a blank page; `camera` is typed `PerspectiveCamera | undefined` |
| 3 DEMAND   |     16 | Closed `always` or `manual`; a frame owed on ready and on unpause; `useSceneDraw` returns `false` when nothing drew; `onReady` after the first drawn frame                                                                                                                                                                                                           |
| 4 PROPS    |     15 | No prop patch in the package; each piece maps its props, and an `on*` callback is assigned as a property                                                                                                                                                                                                                                                             |
| 5 SIZE     |     14 | The canvas sets its own box from the parent by observer; size and camera aspect in one tick; no debounce; no mount-time zero-size warning; the pixel ratio in `size`                                                                                                                                                                                                 |
| 6 RENDERER |     11 | `createRenderer` is the one settings site; `init()` is awaited before the first frame                                                                                                                                                                                                                                                                                |
| 7 LOOP     |     10 | One ordered list by registration; the clock read once; the draw last; removal at scope end                                                                                                                                                                                                                                                                           |
| 8 CAMERA   |     10 | Registers as active on mount; aspect follows the canvas; `lookAt` applied once in its own script                                                                                                                                                                                                                                                                     |
| 9 LIFE     |     10 | Teardown releases the renderer and context in either parent-child order, each step idempotent; a pending init's renderer is disposed when the init settles; remount builds a fresh scope; a frame or init throw goes to `onError`; a canvas with a camera and no other piece clears and reports nothing                                                              |
| 10 REACT   |      8 | Objects are plain, never `ref`; `size` is plain; the camera ref is `shallowRef`; no template reads a per-frame value (a test in 2.3)                                                                                                                                                                                                                                 |
| 11 DISPOSE |      8 | Each owned resource disposed once; an object with no `dispose` skipped; the package's own listeners removed at scope end                                                                                                                                                                                                                                             |
| 12 LOADER  |      7 | Not in the package: its one consumer is `Gem`, converted in phase 3 with its own loads                                                                                                                                                                                                                                                                               |
| 13 BUNDLE  |      6 | `three` is a peer, one copy; the bundle record measures the gzip bytes                                                                                                                                                                                                                                                                                               |
| 14 PERF    |      5 | No pointer pass in the package; frame time measured by the done gate                                                                                                                                                                                                                                                                                                 |
| 15 HMR     |      3 | A template edit keeps each piece's object; a script edit re-creates it and disposes the old one once                                                                                                                                                                                                                                                                 |

### The defects each construction excludes

The issue numbers each rule answers, from the audit's rules section. The construction in the row excludes every one of them. A row with no issue number of its own in `Tresjs/tres` answers only `cientos` issues, which are named where they fall.

- **1 ATTACH**: #72 #120 #188 #199 #284 #303 #366 #413 #415 #446 #496 #503 #528 #556 #600 #615 #701 #706 #746 #751 #1005 #1142 #1245 #1271 #1283.
- **2 CONTEXT**: #107 #153 #160 #173 #209 #297 #516 #537 #560 #572 #573 #591 #732 #784 #849 #886 #905 #1180 #1228, and `cientos` #249.
- **3 DEMAND**: #140 #408 #624 #639 #689 #692 #720 #766 #909 #1078 #1109 #1139 #1220 #1331 #1487, and `cientos` #423.
- **4 PROPS**: #5 #56 #100 #164 #198 #229 #360 #363 #445 #542 #605 #827 #1010 #1071, and `cientos` #80.
- **5 SIZE**: #127 #263 #493 #511 #595 #765 #848 #980 #1024 #1047 #1075 #1226 #1285 #1286.
- **6 RENDERER**: #124 #243 #272 #594 #679 #876 #883 #1051 #1096 #1216 #1563.
- **7 LOOP**: #81 #202 #251 #252 #607 #633 #1043 #1045 #1305 #1365.
- **8 CAMERA**: #190 #273 #383 #727 #760 #872 #978 #1020 #1027 #1392.
- **9 LIFE**: #302 #475 #697 #796 #815 #851 #923 #1002, and `cientos` #316 and #507.
- **10 REACT**: #33 #37 #430 #694 #778 #791 #1033 #1490.
- **11 DISPOSE**: #449 #682 #721 #912 #1065 #1107 #1328 #1574.
- **13 BUNDLE**: #1167 #1211 #1338, and `cientos` #98 #254 #653. Rule 12 (LOADER, #45 #444 #877 #1110 #1130 #1157 #1503) and rule 14 (PERF, #711 #797 #1175 #1323, and `cientos` #100) are answered in `Gem`'s own code and by the done gate, not by a construction in the package.
- **15 HMR**: #23 #154 #271, by the Vite module edit and a test in phase 3, not by a unit test in the package.

Pointer and raycasting rows (31 of the `NA` rows) are not applicable while no scene picks an object.

## The pilot: `Props/Fixture`

It is the smallest scene: 47 lines, one canvas, one camera, two lights, one box. It has a parity fixture and a visual suite. It uses no loop, loader, shadow or render-mode switch. Its dependency on the package is the canvas, the camera, the object attach and the dispose, which is every rule the package has to satisfy in its first conversion.

Its first risk is not manual mode, which it never uses. The design named manual mode as the pilot's first risk, and that applies to the Session, which is the first manual user. So the manual-mode and owed-frame tests go into the package's suite (task 2.3) before the World batch, and the pilot's gate does not cover them.

Before (`Props/Fixture/Index.vue`, template):

```vue
<TresCanvas :renderer="createTresRenderer" @ready="emit('ready')">
  <TresPerspectiveCamera :far="2000" :fov="cameraPose.fov" :position="cameraPose.position" :rotation="cameraRotation" />
  <TresAmbientLight :intensity="0.6" />
  <TresDirectionalLight :intensity="1.4" :position="[4, 6, 5]" />
  <TresMesh :scale="[1, 2, 1]">
    <TresBoxGeometry />
    <TresMeshStandardMaterial color="#c9a25a" />
  </TresMesh>
</TresCanvas>
```

After (the host, and the box as a piece in its folder):

```vue
<!-- Props/Fixture/Index.vue -->
<template>
  <div class="props-fixture">
    <canvas ref="canvas" />
    <template v-if="isReady">
      <PropsFixtureCamera :pose="cameraPose" />
      <PropsFixtureLights />
      <PropsFixtureBox />
    </template>
  </div>
</template>
```

```vue
<!-- Props/Fixture/Box/Index.vue -->
<script setup lang="ts">
import { useSceneObject } from "vue-threejs-headless";
import { BoxGeometry, Mesh, MeshStandardMaterial } from "three/webgpu";

const geometry = new BoxGeometry(1, 1, 1);
const material = new MeshStandardMaterial({ color: "#c9a25a" });
const box = new Mesh(geometry, material);
box.scale.set(1, 2, 1);
useSceneObject(box, { owned: [geometry, material] });
</script>

<template></template>
```

The host's `<script setup>` calls `const { isReady } = useSceneCanvas(canvas, { createRenderer, onError, renderMode: "always", onReady: () => emit("ready") })`, which provides the context to the pieces beneath it and mounts them only once `isReady` is true. The host calls nothing else, so the three pieces above are the only place the frame, camera and object composables run.

## Batches

Each batch lists the files it touches. Batches share no file, so they convert in parallel. Each is one conversion, with its own parity gate.

| Batch                  | Files                                                                                                                                                                                                                                                                                                         | Gate, and what it waits for                                      |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------- |
| B0 prerequisite        | the package and its suite; `genshin-world/src/services/scene/createSceneRenderer.ts`                                                                                                                                                                                                                          | no scene file changes; 2.3's tests pass                          |
| B1 pilot               | `components/Props/Fixture/Index.vue`, the new `Props/Fixture/Camera`, `Lights`, `Box` pieces                                                                                                                                                                                                                  | parity captures unchanged; frame time and bundle not worse       |
| B2 character viewer    | `components/Character/Scene/Index.vue`, `Character/Model/Index.vue`                                                                                                                                                                                                                                           | the same gates, on the Character scene                           |
| B3 login               | `components/Login/Screen/Index.vue`, `Login/Scene/Index.vue`, `composables/usePostPipeline.ts` (its signature is unchanged for `usePostChain.ts` in B9a)                                                                                                                                                      | after phase 1 tasks 1.1 (the door) and 1.4 (the capture's cause) |
| B4 gem                 | `apps/web/app/components/Visual/Gem/Index.client.vue`, `Gem/Scene.vue`                                                                                                                                                                                                                                        | the driven-browser check; phase 3                                |
| B5 world canvas        | `World/Session/Index.vue`, `World/Session/Canvas/Index.vue`, `models/world/WorldCameraOptions.ts`, `composables/useWorldCamera.ts`                                                                                                                                                                            | after phase 1 tasks 1.3 and 1.5                                  |
| B6 terrain and water   | `World/Terrain`, `Water`, `Rivers`, `Waterfalls`, `Weather`, `SightTrails`, `Plants`, `Grass`; `composables/useTerrainReceive.ts`                                                                                                                                                                             | the World's parity captures                                      |
| B7 landmarks and props | `World/Landmarks`, `Landmark/{Building,Offering,Pillar,Statue,Rock,Tree}`, `FrostbearingTree`, `StandIns`, `Realm`, `Interactables`, `Wildlife`, `Critter`                                                                                                                                                    | the same                                                         |
| B8 actors              | `World/Character`, `World/Enemies`, `World/FreeCamera`                                                                                                                                                                                                                                                        | the same                                                         |
| B9a Windrise           | `World/Windrise/Index.vue`; `composables/useSceneReady.ts`, `useAreaWeather.ts`, `useFloatingOrigin.ts`, `useRegionData.ts`, `useResidentSpots.ts`, `useSheerCold.ts`, `useSky.ts`, `useSunShadow.ts`; `useWindriseSky.ts`, `usePostChain.ts` and `useSheerColdGauge.ts` call these with unchanged signatures | the same                                                         |
| B9b fishing and quest  | `Fishing/Props/Index.vue`, `Fishing/Scene/{Fish,Float,PointRing,Rod,Splash}/Index.vue`, `Quest/Beam/Index.vue`                                                                                                                                                                                                | the same                                                         |
| B10 removal            | `createTresRenderer.ts`, `scripts/tres/tresCustomElements.ts`, `tresjs-nuxt`, `apps/web/configuration/modules.ts`, the catalog pins                                                                                                                                                                           | after every batch; the owner deprecates `tresjs-nuxt` on npm     |

Order: B1 first, the smallest scene with a parity fixture, so the package's first real use is a gate that can fail cheaply. B2 and B4 are self-contained canvas hosts. B3 waits on phase 1 because the login door moves out of the refs first. The World batches B5 to B9b share one integration: a piece needs the new canvas's context, so the World canvas flips in the same change that converts its children. Their files are disjoint, so the edits run in parallel. The files are merged together.

`createTresRenderer.ts` is touched only by B10, after its last importer converts. Until then the old file is a single consumer's import, not a second code path.

## Open questions

1. **Canvas as a composable, or as a package component.** Recommendation: composable. The host writes one `<canvas>` and one call, and no package SFC is needed.
2. **Pieces as child SFCs, or script in the host.** Decided: child SFCs for every piece, fixed set or not, since a host's own setup cannot inject its own provide (the pieces-only rule, above). The host's setup calls `useSceneCanvas` and nothing else.
3. **The first manual frame.** TresJS draws it after a 100 ms timer. Recommendation: draw on ready, with no timer. A visible difference would show in the Session's parity captures, which the gate catches.
4. **Keep `useSceneFrameDrawn`.** Two call sites read a drawn frame. Recommendation: keep it, since moving them before the draw costs one frame of lag on the door and the spin.
5. **Loader in the package.** Recommendation: no. `Gem` is its only consumer, and rule 12 is met in `Gem`'s own code in phase 3.
6. **Shadows in the factory.** `createSceneRenderer` takes `{ shadows }`, so the pilot stays shadow-free. Recommendation: yes, it is per canvas.
