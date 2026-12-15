# Scene API: vue-threejs-headless

Task 2.2 of [the change](tasks.md). It designs the package from the [upstream audit](../../../specs/vue-threejs-headless/upstream/design.md) and the phase 0 probes in [the design](design.md). No export is a TresJS name, and none re-exports or adapts one.

The signatures below are the package as built. [The design's review section](design.md#design-review) records why they differ from the first sketch.

The package is headless: it draws and styles nothing of its own. It ships single-file components as well as composables, since the template is where a scene's hierarchy is written. A scene piece renders no element. `SceneCanvas` renders one wrapper, a `div` with the class `scene-canvas`, around its `<canvas>`: the wrapper is the element the resize observer watches, and the renderer sizes to its box. The canvas fills the wrapper, which is `position: relative`, and a host sizes the scene by giving the wrapper a box, since the class and attributes on `<SceneCanvas>` land on the wrapper. The package is built the way `vue-phaserjs` builds its components: `getTsdownConfigurationVue`, the `#src/*.vue` import mapping, and a `components/index.ts` the entry re-exports. `vue` and `three` are peers.

## Scope

Built: only what a scene in this monorepo uses. Render modes `always` and `manual`, because `on-demand` has no call site. Perspective cameras, because no orthographic camera is used. Lights and meshes only for the tags the scenes use: `TresGroup`, `TresMesh`, `TresBoxGeometry`, `TresMeshStandardMaterial`, `TresPerspectiveCamera`, `TresAmbientLight`, `TresDirectionalLight`, and `primitive`.

Left out, no call site: on-demand render mode, orthographic cameras, pointer events and raycasting, `extend`, the `glsl` option, the cientos wrappers, and loaders (`Gem` is their only consumer, converted in phase 3). Their audit rows are not applicable by scope, and the table of rules below says where each is answered.

## Components

Every option of `SceneCanvas` is optional, and an absent one is the package's default. Of the pieces, only `SceneObject` and `SceneRoot` require their `object`; every other prop is optional, and an absent one keeps the piece's default, or for a host's object the visibility it was made with. The defaults are the ones the five real canvas hosts share, so a host states only what differs. The composable's defaults live in one place: `createDefaultRenderer`, the render mode and the error sink in `useSceneCanvas`.

| Component                | Props (default when absent)                                                                                                                                                                                 | What it does                                                                                                                                                                                                               |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SceneCanvas`            | `renderMode` (`always`), `pixelRatio` (the device's), `clearAlpha` (1, opaque), `hasShadows` (off), `toneMapping` (the default renderer's ACES Filmic), `createRenderer` (the WebGPU default, multisampled) | Owns the `<canvas>`, calls `useSceneCanvas`, renders its slot once ready, emits `ready`, exposes `context`.                                                                                                                |
| `SceneGroup`             | `userData` (absent, the group's own), `isVisible` (true), the transform props                                                                                                                               | A group, provided to the pieces beneath it.                                                                                                                                                                                |
| `SceneObject`            | `object` (required), the transform props                                                                                                                                                                    | Attaches a host's own object, the replacement for `<primitive>`. A changed `object` is attached in its place, and the one it replaces is detached.                                                                         |
| `SceneMesh`              | `geometry` and `material` (absent, a child piece supplies them), `isCastingShadow` and `isReceivingShadow` (off), `userData` (absent, the mesh's own), the transform props                                  | A mesh, provided to the geometry and material beneath it.                                                                                                                                                                  |
| `SceneBoxGeometry`       | `width`, `height`, `depth` (1)                                                                                                                                                                              | The box its mesh draws. A changed size rebuilds it, and the box it replaces is released at once.                                                                                                                           |
| `SceneStandardMaterial`  | `color`                                                                                                                                                                                                     | The material its mesh draws with. The colour follows the prop on the same material.                                                                                                                                        |
| `ScenePerspectiveCamera` | `fov` (50), `near` (0.1), `far` (2000), `lookAt`, the transform props                                                                                                                                       | A camera, active while mounted. `fov`, `near` and `far` are live: a change rebuilds the projection. Aimed once at `lookAt`, in setup, and a rotation given with a `lookAt` is not applied.                                 |
| `SceneAmbientLight`      | `intensity` (1)                                                                                                                                                                                             | An ambient light.                                                                                                                                                                                                          |
| `SceneDirectionalLight`  | `intensity` (1), the transform props                                                                                                                                                                        | A directional light.                                                                                                                                                                                                       |
| `SceneRoot`              | `object` (required)                                                                                                                                                                                         | Makes an object other than the canvas's scene the parent its pieces attach to; attaches nothing itself. A piece under it is drawn by whatever draws that object, such as the sight mask the World draws beside the canvas. |

The transform props are `position`, `rotation`, `scale`, `isVisible` and `renderOrder`. The attach applies them to the piece's own object, now and on each change, so a changed prop moves the same object and never makes another. A piece that makes its own object is visible unless its `isVisible` is `false`. A `SceneObject` keeps its object's own visibility when `isVisible` is absent. Plain props follow the same rule: a colour or an intensity changes the object it set. A camera's `lookAt` is read once, at mount, and a change to it is a new key: it is aimed once so a controller that moves the camera is not overridden by a prop re-apply.

Per-frame motion is never a template binding. A piece that moves each frame calls `useSceneFrame` and writes its object's fields, so a frame re-renders no component.

`SceneCanvas` is the one component that calls `useSceneCanvas`, so it is the one that holds the context. It exposes it with `defineExpose({ context })`, which is how a parent that needs the camera or `advance` reads them. The canvas's clear alpha, `hasShadows` and tone mapping are read at mount, and its `createRenderer` too. `renderMode` and `pixelRatio` are read on each frame, so a host can switch between `always` and `manual`, and a changed pixel ratio range reaches the next frame.

`SceneCanvas` logs each failure to the console and emits it as an `error` event. The composable `useSceneCanvas` logs by default and takes an `onError` option.

## Composables

The composables under the components stay exported, since a host that is not a scene component (the Session's canvas and its pieces) needs them and a piece may be written in script.

```ts
export interface SceneCanvasOptions {
  createRenderer?: ((canvas: HTMLCanvasElement) => WebGPURenderer) | undefined; // absent: the default renderer, multisampled
  clearAlpha?: number | undefined; // set after the factory made the renderer; absent: 1, opaque
  onError?: ((error: unknown) => void) | undefined; // absent: logged to the console
  onReady?: (() => void) | undefined; // once, after the first drawn frame
  pixelRatio?: MaybeRefOrGetter<readonly [min: number, max: number] | undefined> | undefined; // clamped; absent: the device's own
  renderMode?: MaybeRefOrGetter<SceneRenderMode | undefined> | undefined; // absent: always
  hasShadows?: true | undefined; // turns the shadow map on; absent leaves the factory's
  toneMapping?: ToneMapping | undefined; // set after the factory made the renderer; absent: the factory's own, ACES Filmic for the default
}

export interface SceneContext {
  advance: () => void; // manual mode: draws one frame once ready; ignored in always mode
  camera: ShallowRef<PerspectiveCamera | undefined>; // the most recently mounted camera still mounted; perspective cameras only
  isReady: Readonly<ShallowRef<boolean>>; // true once the renderer has initialised; the host mounts its pieces under v-if="isReady"
  readonly renderer: WebGPURenderer; // a getter: throws SceneNotReadyError before isReady, and after the host is torn down
  scene: Scene; // the root every top-level piece attaches to
  size: SceneSize; // plain fields, written on resize; read by frame callbacks, never by a template
}

export interface SceneSize { height: number; pixelRatio: number; width: number }
export interface SceneClock { camera?: PerspectiveCamera | undefined; delta: number; elapsed: number } // seconds since the last frame, and since the first; the canvas's active camera, if any
export type SceneFrameCallback = (clock: SceneClock) => void;

export const useSceneCanvas: (canvas: Readonly<ShallowRef<HTMLCanvasElement | null>>, options?: SceneCanvasOptions) => SceneContext;
export const useSceneContext: () => SceneContext; // throws SceneParentMissingError with no canvas above
export const useSceneFrame: (callback: SceneFrameCallback, priority?: number) => void;
export const useSceneFrameDrawn: (callback: SceneFrameCallback) => void;
export const useSceneDraw: (draw: () => boolean) => void;
export const useSceneOwned: () => { own: <T extends { dispose: () => void }>(resource: T) => T };
export const useSceneObject: (object: MaybeRefOrGetter<Object3D | undefined>, transform?: () => SceneTransform) => void;
export const useSceneGroup: (group: Group, transform?: () => SceneTransform) => void;
export const useSceneCamera: (camera: PerspectiveCamera, transform?: () => SceneTransform) => void;
```

The errors are named classes: `SceneParentMissingError` (a piece with no canvas or group above it, the silent inject miss of issue 107), `SceneCameraMissingError` (a frame with no camera, reported once through `onError`, issue 190), `SceneNotReadyError` (a renderer read before its canvas is ready, or after teardown), and `SceneNoAreaError` (a canvas's box has no area after layout, reported once through `onError`).

## The mount order

`useSceneCanvas` is called in `SceneCanvas`'s setup, when the canvas ref is still null, so it cannot create the renderer there. The construction has one path:

1. The setup provides the context with `isReady` false. Its `renderer` getter throws `SceneNotReadyError`, and no piece is mounted, since each sits under `v-if="isReady"`.
2. The canvas mounts. In its mounted hook the composable creates the renderer from the canvas, applies `clearAlpha`, `hasShadows` and `toneMapping` to it, and, for a WebGPU renderer, awaits `init()`. A failed init, or a `createRenderer` that throws, goes to `onError`, and nothing else runs.
3. A host torn down while `init()` is pending has its renderer disposed when `init()` settles, and no piece mounts. A host torn down otherwise disposes the renderer at once.
4. Otherwise `isReady` becomes true, and after `nextTick` every piece has set up with a renderer. The size is the canvas's parent's content box, the observer is attached, and the first frame runs: drawn once in manual mode, or the loop starts in always mode.

A manual canvas draws its owed frame on ready and on the first frame after a switch to always. A resize also draws at once, in either mode, and otherwise a manual canvas draws only on `advance()`. There is no timer.

## The pieces are slot children

`inject` cannot see a provide made in the same component, so a component cannot call a piece composable in its own setup. A piece is a child, rendered in the slot of the component above it, and a slot's children inherit the provides of the component that renders the slot. That is how the template hierarchy is the scene hierarchy: `SceneCanvas` provides the context and the scene root, `SceneGroup` provides its group, and `SceneMesh` provides its mesh. A piece composable called in the host's own setup finds no provider and throws `SceneParentMissingError`, so the rule is enforced rather than documented.

The rejected alternatives, an explicit `context` option and a `parent` option, are in the [scene pieces page](../../../specs/vue-threejs-headless/scene-pieces/design.md), which owns that record.

## The audit rules, and what each construction does

| Rule       | Issues | Construction                                                                                                                                                                                               |
| :--------- | -----: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 ATTACH   |     25 | Attach in setup, detach in scope dispose, no clone, re-create by `key`, `renderOrder` a transform prop                                                                                                     |
| 2 CONTEXT  |     20 | Per-canvas provide, injected only by pieces; no module state; the named errors for no parent, no camera and no renderer yet                                                                                |
| 3 DEMAND   |     16 | Closed `always` or `manual`; a frame owed on ready and on a switch to always; `useSceneDraw` returns `false` when nothing drew; `onReady` after the first drawn frame                                      |
| 4 PROPS    |     15 | Each component maps its props; the transform props are one composable; an `on*` callback is assigned as a property                                                                                         |
| 5 SIZE     |     14 | The canvas sizes from its parent by observer, content box for both the first size and each later one; size and aspect in one tick; a zero-size box keeps the last size; the pixel ratio follows the device |
| 6 RENDERER |     11 | The default renderer, or the host's `createRenderer`; the canvas settings applied after it; `init()` awaited before the first frame                                                                        |
| 7 LOOP     |     10 | One ordered list by registration; the clock read once from the timer; the draw last; each callback isolated and each distinct error reported once                                                          |
| 8 CAMERA   |     10 | Active while mounted; aspect set at attach and on each resize; `lookAt` applied once in setup                                                                                                              |
| 9 LIFE     |     10 | Teardown releases the renderer and context in either order, each step idempotent; a remount builds a fresh renderer                                                                                        |
| 10 REACT   |      8 | Objects are plain, never `ref`; `size` is plain; the camera ref is `shallowRef`; no template reads a per-frame value                                                                                       |
| 11 DISPOSE |      8 | Each owned resource disposed once; an entry with no `dispose` skipped; the package's own observer disconnected at scope end                                                                                |
| 12 LOADER  |      7 | Not in the package: `Gem` is its only consumer, and its loads are phase 3                                                                                                                                  |
| 13 BUNDLE  |      6 | `three` is a peer, one copy; the bundle record measures the gzip bytes                                                                                                                                     |
| 14 PERF    |      5 | No pointer pass in the package; frame time measured by the done gate                                                                                                                                       |
| 15 HMR     |      3 | A template edit keeps each piece's object; a script edit re-creates it and disposes the old one once                                                                                                       |

The issue numbers each rule answers are the audit's own rules section, the [upstream page](../../../specs/vue-threejs-headless/upstream/design.md#rules-the-audit-gives-the-package-for-task-22), and each `MUST` row's test or reason is recorded there too. This page owns the construction column only.

## The five canvas hosts, restructured

Each host's canvas props as it is written today, and what it becomes. The renderer factory `createTresRenderer` is not needed: its only settings are the power preference the default already sets and the tone mapping, which is a canvas prop.

| Host                    | Today                                                           | After                                                                                                                                                                                                                                                                                                                                 |
| :---------------------- | :-------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Props/Fixture`         | `TresCanvas` with `createTresRenderer`, `@ready`                | `<SceneCanvas>` on the engine's factory with ACES Filmic tone mapping, `@ready` publishing the context                                                                                                                                                                                                                                |
| `Character/Scene`       | `createTresRenderer`, `GENSHIN_TONE_MAPPING`                    | `<SceneCanvas>` on the engine's factory, which sets the Genshin tone mapping                                                                                                                                                                                                                                                          |
| `Login/Screen`          | `createTresRenderer`, `GENSHIN_TONE_MAPPING`, `hasShadows`      | `<SceneCanvas has-shadows>` on the engine's factory                                                                                                                                                                                                                                                                                   |
| `World/Session/Canvas`  | `createTresRenderer`, `dpr`, the `sceneRefs.canvas` ref         | `<SceneCanvas :pixel-ratio="canvasPixelRatio" :render-mode="manual" ref="sceneRefs.canvas">`; a renderless clock piece is its first child, since frame order is registration order; the clock piece emits `context`, which the session root hands to the camera store (`store/session/camera.ts`), which needs `camera` and `advance` |
| `apps/web` `Visual/Gem` | `clear-alpha="0"`, `hasShadows`, `OrbitControls` as a component | `<SceneCanvas :clear-alpha="0" has-shadows>`; `OrbitControls` becomes a piece under the canvas whose setup builds the controls over the camera and `context.renderer.domElement`, with its update in `useSceneFrame`. Its move from the camera's prop is a `useSceneFrame` write, not a template binding                              |

The `cameraPose` prop of `Props/Fixture` and the camera props of `Character/Scene` are live: position, rotation and scale update the same camera through the transform `useSceneCamera` takes. A `lookAt` that changes needs a `key`, since it is aimed once; a camera's `rotation` is live only without one.

## The pilot: `Props/Fixture`

The smallest scene: one canvas, one camera, two lights and one box. It has a parity fixture and a visual suite. It uses no loop, loader, shadow or render-mode switch, and its dependency on the package is the canvas, the camera, the object attach and the dispose: every rule the package has to satisfy in its first conversion.

Its first risk is manual mode, which it never uses. That risk belongs to the Session, the first manual user, so the manual-mode and owed-frame tests are in the package's suite (task 2.3) before the World batch.

Before (`Props/Fixture/Index.vue`, TresJS, 47 lines):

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

After, the template takes the form the api shows: every piece is a component in the template. The canvas fills its parent, so the page or screen that mounts it gives the box. The file carries two host pieces beyond that, both measured below:

```vue
<template>
  <SceneCanvas ref="sceneCanvas" :clear-alpha="1" :tone-mapping="ACESFilmicToneMapping" @ready="onReady">
    <ScenePerspectiveCamera
      :far="2000"
      :fov="cameraPose.fov"
      :position="cameraPose.position"
      :rotation="cameraRotation"
    />
    <SceneAmbientLight :intensity="0.6" />
    <SceneDirectionalLight :intensity="1.4" :position="[4, 6, 5]" />
    <!-- A unit box stretched to the prop's proportions -->
    <SceneMesh :scale="[1, 2, 1]">
      <SceneBoxGeometry />
      <SceneStandardMaterial color="#c9a25a" />
    </SceneMesh>
  </SceneCanvas>
</template>
```

The template is 23 lines against the 19 it replaces. The script is 53 against 19, so the file is 85 lines against 47, and the pilot does not meet the done gate's measure of lines at call sites. Two parts of the script are not the api's form. `onReady` publishes the canvas's context into the parity page's scene context, which the bench reads (about 17 lines, the host's job until the package gives the parity page a way to read a canvas). `cameraRotation` converts the YXZ pose through a quaternion, since `SceneTransform` takes an XYZ tuple (about 12 lines, which a rotation order on the transform would remove).

The pilot's `v-if="isReady"` is the canvas's own, so the host writes no `isReady` at all.

## Batches

Each batch lists the files it touches. Batches share no file, so they convert in parallel. Each is one conversion, with its own parity gate.

| Batch                  | Files                                                                                                                                                                                                                                                                                                                        | Gate, and what it waits for                                      |
| :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| B0 prerequisite        | the package and its suite                                                                                                                                                                                                                                                                                                    | no scene file changes; 2.3's tests pass                          |
| B1 pilot               | `components/Props/Fixture/Index.vue`, the new `Props/Fixture/Camera`, `Lights`, `Box` pieces                                                                                                                                                                                                                                 | parity captures unchanged; frame time and bundle not worse       |
| B2 character viewer    | `components/Character/Scene/Index.vue`, `Character/Model/Index.vue`                                                                                                                                                                                                                                                          | the same gates, on the Character scene                           |
| B3 login               | `components/Login/Screen/Index.vue`, `Login/Scene/Index.vue`, `composables/usePostPipeline.ts` (its signature is unchanged for `usePostChain.ts` in B9a)                                                                                                                                                                     | after phase 1 tasks 1.1 (the door) and 1.4 (the capture's cause) |
| B4 gem                 | `apps/web/app/components/Visual/Gem/Index.client.vue`, `Gem/Scene.vue`                                                                                                                                                                                                                                                       | the driven-browser check; phase 3                                |
| B5 world canvas        | `World/Session/Index.vue`, `World/Session/Canvas/Index.vue`, `store/session/camera.ts`                                                                                                                                                                                                                                       | after phase 1 tasks 1.3 and 1.5                                  |
| B6 terrain and water   | `World/Terrain`, `Water`, `Rivers`, `Waterfalls`, `Weather`, `SightTrails`, `Plants`, `Grass`; `composables/useTerrainReceive.ts`                                                                                                                                                                                            | the World's parity captures                                      |
| B7 landmarks and props | `World/Landmarks`, `Landmark/{Building,Offering,Pillar,Statue,Rock,Tree}`, `FrostbearingTree`, `StandIns`, `Realm`, `Interactables`, `Wildlife`, `Critter`                                                                                                                                                                   | the same                                                         |
| B8 actors              | `World/Character`, `World/Enemies`, `World/FreeCamera`                                                                                                                                                                                                                                                                       | the same                                                         |
| B9a Windrise           | `World/Windrise/Index.vue`; `composables/world/windrise/useSceneReady.ts`, `useAreaWeather.ts`, `useFloatingOrigin.ts`, `useRegionData.ts`, `useResidentSpots.ts`, `useSheerCold.ts`, `useSky.ts`, `useSunShadow.ts`; `useWindriseSky.ts`, `usePostChain.ts` and `useSheerColdGauge.ts` call these with unchanged signatures | the same                                                         |
| B9b fishing and quest  | `Fishing/Props/Index.vue`, `Fishing/Scene/{Fish,Float,PointRing,Rod,Splash}/Index.vue`, `Quest/Beam/Index.vue`                                                                                                                                                                                                               | the same                                                         |
| B10 removal            | `createTresRenderer.ts`, the genshin-world element list, `tresjs-nuxt`, `apps/web/configuration/modules.ts`, the catalog pins                                                                                                                                                                                                | after every batch; the owner deprecates `tresjs-nuxt` on npm     |

Order: B1 first, the smallest scene with a parity fixture, so the package's first real use is a gate that can fail cheaply. B2 and B4 are self-contained canvas hosts. B3 waits on phase 1 because the login door moves out of the refs first. The World batches B5 to B9b share one integration: a piece needs the new canvas's context, so the World canvas flips in the same change that converts its children. Their files are disjoint, so the edits run in parallel.

The conversion rule, the owner's: no tag-for-tag translation. Each batch redesigns its userland scene code on the new components, since the Genshin scenes dogfood the package. An awkward spot is fixed in the package, not worked around in the scene, once a second caller would hit it. The parity captures and the frame-time and bundle gates guard the behaviour, so a redesign is free to change the code's shape.

`createTresRenderer.ts` is touched only by B10, after its last importer converts. Until then the old file is a single consumer's import, not a second code path.

## Open questions

1. **Canvas as a composable, or as a component.** Decided: both. `SceneCanvas` is the component every host uses; `useSceneCanvas` stays for a host written in script.
2. **Pieces as child components, or script in the host.** Decided: child components for every piece, fixed set or not, since a host's own setup cannot inject its own provide.
3. **The first manual frame.** Decided: drawn on ready, with no timer. A visible difference would show in the Session's parity captures, which the gate catches.
4. **Keep `useSceneFrameDrawn`.** Decided: keep it, since moving the door and the spin before the draw costs one frame of lag.
5. **A loader in the package.** Decided: no. `Gem` is its only consumer, and its loads are phase 3.
6. **Shadows and tone mapping in the factory.** Decided: canvas props, applied after the factory, so the pilot stays shadow-free and a host's factory need not repeat them.
7. **An error event on `SceneCanvas`.** Decided: yes. `SceneCanvas` logs each failure and emits it as `error`, and the World canvas listens to it and passes it up to the session.
