# Scene API: vue-threejs-headless

Task 2.2 of [the change](tasks.md). It designs the package's API from the [upstream audit](upstream-audit.md) (rules 1 to 15, and the MUST and CBC rows) and the phase 0 table in [the design](design.md). It is a redesign: no export is a TresJS name, and none re-exports or adapts one.

The package is composables and types with one entry, following the [headless package shape](../../specs/architecture/headless-package-shape/design.md). It ships no component, since no headless package in the repo does. A scene piece is an SFC in the app that renders nothing and calls a composable; `vue` and `three` are peers.

## Scope

Built: only what a scene in this monorepo calls. Render modes `always` and `manual`, because `on-demand` has no call site. Perspective cameras, because no orthographic camera is used.

Left out, no call site: on-demand render mode, orthographic cameras, pointer events and raycasting, `extend`, the `glsl` option, the cientos wrappers. Their audit rows are not applicable by scope, not by construction.

## Exports

| Export                    | Signature                           | Replaces (call sites)                                                                                                                                                                                                       | Audit rules, by construction |
| :------------------------ | :---------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------- |
| `useSceneCanvas`          | `(canvas, options) => SceneContext` | `TresCanvas` in `Props/Fixture`, `Character/Scene`, `Login/Screen`, `World/Session/Canvas`, `apps/web` `Visual/Gem/Index.client.vue`; `useTres()` in 19 files; `TresCanvasInstance` in `models/world/WorldCameraOptions.ts` | 2, 3, 5, 6, 9, 10            |
| `useSceneFrame`           | `(callback) => void`                | `useLoop().onBeforeRender` in 21 files; the Session's `@before-loop`                                                                                                                                                        | 7, 9                         |
| `useSceneFrameDrawn`      | `(callback) => void`                | `useLoop().onRender` in `Login/Scene` and `Gem/Scene`; the Session's `@loop`                                                                                                                                                | 7                            |
| `useSceneDraw`            | `(draw) => void`                    | `useLoop().render` in `usePostPipeline.ts`                                                                                                                                                                                  | 3, 7                         |
| `useSceneObject`          | `(object, options?) => void`        | `<primitive :object>` in about 30 files; the mesh, geometry, material and light tags in `Props/Fixture`, `Realm`, `Quest/Beam`, `Rivers`, `Waterfalls`, `Login/Scene`                                                       | 1, 4, 10, 11, 15             |
| `useSceneGroup`           | `(group, options?) => void`         | `TresGroup` in `Landmark/Building`, `Offering`, `Pillar`, `Statue`, `Landmarks`, `Windrise`                                                                                                                                 | 1, 2                         |
| `useSceneCamera`          | `(camera, options?) => void`        | `TresPerspectiveCamera` in `Props/Fixture`, `Character/Scene`, `Login/Screen`, `World/Session/Canvas`, `Gem`                                                                                                                | 1, 8                         |
| `SceneParentMissingError` | `class extends Error`               | the silent `inject` miss of `TresJS` (issue 107)                                                                                                                                                                            | 2                            |
| `SceneCameraMissingError` | `class extends Error`               | the blank page with no camera (issue 190), reported through `onError`                                                                                                                                                       | 2, 9                         |

Types exported with them: `SceneCanvasOptions`, `SceneContext`, `SceneSize`, `SceneClock`, `SceneObjectOptions`.

```ts
export interface SceneCanvasOptions {
  // Called once, synchronously, with the canvas. The renderer's settings are set here and nowhere else
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  renderMode: MaybeRefOrGetter<"always" | "manual">;
  // The device pixel ratio clamped to this range; absent, the device's own
  pixelRatio?: readonly [min: number, max: number];
  onReady?: () => void; // once, after the first frame is drawn
  onError?: (error: unknown) => void; // a failed init, a failed frame, an empty canvas
}

export interface SceneContext {
  advance: () => void; // manual mode: draws one frame; ignored in always mode
  camera: ShallowRef<Camera | undefined>; // the most recently mounted camera still mounted
  renderer: WebGPURenderer;
  scene: Scene; // the root every top-level piece attaches to
  size: SceneSize; // plain fields, written on resize; read by frame callbacks, never by a template
}

export interface SceneSize { height: number; pixelRatio: number; width: number }
export interface SceneClock { delta: number; elapsed: number }

export interface SceneObjectOptions {
  owned?: { dispose?: () => void }[]; // resources this piece created; disposed once when its scope ends
  parent?: Object3D; // overrides the injected parent, for a piece that sits in its host's own setup
}

export const useSceneCanvas: (canvas: Readonly<ShallowRef<HTMLCanvasElement | null>>, options: SceneCanvasOptions) => SceneContext;
export const useSceneFrame: (callback: (clock: SceneClock) => void) => void;
export const useSceneFrameDrawn: (callback: (clock: SceneClock) => void) => void;
export const useSceneDraw: (draw: () => boolean) => void;
export const useSceneObject: (object: Object3D, options?: SceneObjectOptions) => void;
export const useSceneGroup: (group: Group, options?: SceneObjectOptions) => void;
export const useSceneCamera: (camera: PerspectiveCamera, options?: SceneObjectOptions) => void;
```

### How each export is built

- **`useSceneCanvas`** calls `provide` in its host's setup, so pieces under the host inject it. It creates the renderer once, awaits `renderer.init()` when `renderer.isWebGPURenderer` is true, and starts the loop at the first drawn frame. A `ResizeObserver` on the canvas's parent sets the renderer size and every registered camera's aspect in the same callback, with no debounce. A manual canvas draws its first frame when ready and then only on `advance()`. A frame with no active camera is not drawn, and `onError` gets one `SceneCameraMissingError`. Switching from manual to always owes a frame by construction, so `useWorldCamera`'s `advance()` call and its TresJS 1487 workaround go. Teardown stops the loop, disposes the renderer, and clears the context. State lives in the context, never at module scope.
- **`useSceneFrame`** adds to a per-canvas list that runs in registration order before the draw. The clock is read once per frame and handed to every callback. Each callback is removed when its scope ends.
- **`useSceneFrameDrawn`** is the same list after the draw. It exists because two call sites read a frame that is already drawn (`Login/Scene`'s door, `Gem`'s spin).
- **`useSceneDraw`** replaces the default draw while its scope lives. It returns `false` when it drew nothing, and the owed frame then stays owed. This keeps the post pipeline's frame accounting.
- **`useSceneObject`** attaches in setup to the injected parent, or `options.parent`, and detaches in its scope's dispose. Disposal removes the object, then disposes each `owned` item that has a `dispose`, once. It never clones or rewrites the object it is handed. A changed input re-creates the piece through a `key`, not through a patch.
- **`useSceneGroup`** is `useSceneObject` plus a provide of the group as the parent of the pieces beneath it.
- **`useSceneCamera`** attaches the camera, makes it the context's `camera` while mounted, and restores the previous one at scope end. Its frustum is set in its own script from its own props.

## The audit rules, and what each construction does

| Rule       | Issues | Construction                                                                                                                                                                                                         |
| :--------- | -----: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 ATTACH   |     25 | Attach in setup, detach in scope dispose, no clone, re-create by `key`, `renderOrder` set by the piece                                                                                                               |
| 2 CONTEXT  |     20 | Per-canvas provide and inject in setup; no module state; `SceneParentMissingError`; no active camera is `SceneCameraMissingError` through `onError`, never a blank page, and `camera` is typed `Camera \| undefined` |
| 3 DEMAND   |     16 | Closed `always` or `manual`; a frame owed on ready and on unpause; `useSceneDraw` returns `false` when nothing drew; `onReady` after the first drawn frame                                                           |
| 4 PROPS    |     15 | No prop patch in the package; each piece maps its props, and an `on*` callback is assigned as a property                                                                                                             |
| 5 SIZE     |     14 | The canvas sets its own box from the parent by observer; size and camera aspect in one tick; no debounce; no mount-time zero-size warning; the pixel ratio in `size`                                                 |
| 6 RENDERER |     11 | `createRenderer` is the one settings site; `init()` is awaited before the first frame                                                                                                                                |
| 7 LOOP     |     10 | One ordered list by registration; the clock read once; the draw last; removal at scope end                                                                                                                           |
| 8 CAMERA   |     10 | Registers as active on mount; aspect follows the canvas; `lookAt` applied once in its own script                                                                                                                     |
| 9 LIFE     |     10 | Teardown releases the renderer and context; remount builds a fresh scope; a frame or init throw goes to `onError`; a canvas with a camera and no other piece clears and reports nothing                              |
| 10 REACT   |      8 | Objects are plain, never `ref`; `size` is plain; the camera ref is `shallowRef`; no template reads a per-frame value (a test in 2.3)                                                                                 |
| 11 DISPOSE |      8 | Each owned resource disposed once; an object with no `dispose` skipped; the package's own listeners removed at scope end                                                                                             |
| 12 LOADER  |      7 | Not in the package: its one consumer is `Gem`, converted in phase 3 with its own loads                                                                                                                               |
| 13 BUNDLE  |      6 | `three` is a peer, one copy; the bundle record measures the gzip bytes                                                                                                                                               |
| 14 PERF    |      5 | No pointer pass in the package; frame time measured by the done gate                                                                                                                                                 |
| 15 HMR     |      3 | A template edit keeps each piece's object; a script edit re-creates it and disposes the old one once                                                                                                                 |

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
    <PropsFixtureCamera :pose="cameraPose" />
    <PropsFixtureLights />
    <PropsFixtureBox />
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

The host's `<script setup>` calls `useSceneCanvas(canvas, { createRenderer, renderMode: "always", onReady: () => emit("ready") })`, which provides the context to the pieces beneath it.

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
2. **Pieces as child SFCs, or script in the host.** Recommendation: child SFCs for anything under `v-if` or `v-for`, since those keep the declared tree. Script in the host for a fixed set, as in the pilot.
3. **The first manual frame.** TresJS draws it after a 100 ms timer. Recommendation: draw on ready, with no timer. A visible difference would show in the Session's parity captures, which the gate catches.
4. **Keep `useSceneFrameDrawn`.** Two call sites read a drawn frame. Recommendation: keep it, since moving them before the draw costs one frame of lag on the door and the spin.
5. **Loader in the package.** Recommendation: no. `Gem` is its only consumer, and rule 12 is met in `Gem`'s own code in phase 3.
6. **Shadows in the factory.** `createSceneRenderer` takes `{ shadows }`, so the pilot stays shadow-free. Recommendation: yes, it is per canvas.
