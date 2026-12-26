# Scene pieces

A scene piece is an ordinary single-file component that renders no element of its own. Its setup calls one composable, which attaches the piece's three.js object to the parent object above it, and detaches and disposes that object when the piece's scope ends. The host is a component that calls `useSceneCanvas` once, and provides the canvas to every piece beneath it.

## How it works

```mermaid
flowchart TD
  HOST["host: calls useSceneCanvas in setup"] -->|"provides context, registry, scene root"| PIECE["piece: calls one composable in setup"]
  HOST -->|"mounts <canvas ref>, then makes the renderer"| RENDERER["renderer: init awaited when WebGPU"]
  RENDERER -->|"isReady true, after nextTick"| PIECE
  PIECE -->|"attach, frame, draw or camera"| REGISTRY["per-canvas registry: frames, cameras, draw override"]
  REGISTRY -->|"each tick, or advance() in manual mode"| LOOP["loop: clock once, frames, draw, after-draw callbacks on success"]
```

## The mount order

`useSceneCanvas` runs in the host's setup, when the canvas ref is still null, so the renderer cannot exist there. It is made in the host's mounted hook instead, and the host mounts its pieces under `v-if="isReady"`. So every piece's setup sees a renderer, and a read of the renderer before the canvas is ready throws `SceneNotReadyError` rather than returning a renderer that does not exist yet.

- The host's setup provides the context with `isReady` false, and its `renderer` getter throws until `isReady` is true.
- In the mounted hook the renderer is made from the canvas. A WebGPU renderer's `init` is awaited, and a failed init goes to `onError`.
- A host torn down while `init` is pending disposes the renderer once the init settles, and mounts no piece. A failed init or a torn-down host never reaches `isReady`.
- Otherwise `isReady` becomes true, and after `nextTick` the pieces have set up. The canvas's parent gives the first size, the resize observer is attached, and the first frame runs.

## The pieces-only rule

`inject` cannot see a provide made in the same component, so a host cannot call a piece composable in its own setup. Every composable other than `useSceneCanvas` is called from a piece, a child component rendered under the host. A call from a host's own setup finds no provider and throws `SceneParentMissingError`, so the rule is enforced rather than written down.

A `SceneRoot` is the one provider that is neither the canvas nor a group: it provides an object other than the canvas's scene as the parent its pieces attach to, such as a scene the canvas does not draw, and attaches nothing itself. The rejected alternatives were an explicit `context` option on each composable, which gives a second way to bind a piece to a canvas, and a `parent` option for a host's own setup, which is the same escape under another name.

## The render loop

Each canvas has one loop. In always mode the renderer is handed the frame function, so the next animation tick runs it. In manual mode `advance()` runs it, and the renderer is not handed a loop at all.

- A frame reads the clock once, then runs the frame callbacks lowest priority first (0 when none is given), in registration order within a priority, then draws. Only a successful draw runs the after-draw callbacks. A missing camera, a draw that returns false or a thrown draw leaves those readers waiting for the next successful frame. Every callback gets the same clock, which carries the canvas's active camera for the frame, undefined when none is mounted, so a callback needs no context to read the camera.
- A replaced draw from `useSceneDraw` stands in for the default draw while its piece is mounted. A draw that returns false leaves the frame owed. Each registration is its own entry, so a draw registered by two pieces is two entries, and unmounting one piece removes only its own.
- The ready signal fires once, after the first frame that drew. A manual canvas draws its owed frame when it becomes ready, with no timer. Switching from manual to always hands the renderer the frame, so the next tick draws the owed frame by construction.
- Each failure the canvas reports is logged and emitted as an `error` event by `SceneCanvas`, so a host that waits on its canvas can move on.
- A frame with no active camera draws nothing and reports `SceneCameraMissingError` through `onError`, once until a frame draws.
- A frame with no area runs no callback, draws nothing and is not ready. A canvas whose box has no area is not on screen, so it runs nothing until a resize gives it area; the owed ready signal and frame then come with that first frame.
- A frame callback that throws goes to `onError`, and the loop keeps ticking.
- A frame runs the callbacks it started with. A callback an earlier one removed in the same frame, by its piece unmounting, is skipped, so no callback runs after its piece has gone.

A host's frame does not re-render any component, since a frame writes no reactive state. The per-frame values are plain fields on the objects and the size, which a template never reads.

## Sizing and cameras

A resize observer on the canvas's parent sets the renderer's size, its pixel ratio and every mounted camera's aspect in one callback, with no debounce. The same callback draws, so a resized canvas shows its new frame at once. A box with no area is reported once, from that callback, which runs after layout: a hidden canvas is reported, and the size at mount is not, since it is read before layout. A camera piece makes its camera the active one while mounted, and the previous camera is active again after it unmounts.

The wrapper `div` fills its parent by default: its width and height are 100 percent, set inline, so a host sizes its canvas by sizing what holds the canvas. A caller that sizes the wrapper otherwise passes a `style` through fallthrough, which overrides the default; a `class` cannot, since the inline size wins over it. A percentage height of a parent with no height of its own is no height, so the wrapper has no area and draws nothing.

## Ownership and teardown

A piece disposes the resources it owns once, when its scope ends, through one path: `useSceneOwned`, whose `own` takes each resource the piece creates, including a geometry or material it makes for its mesh. A resource created after the piece's scope has ended is disposed at once, since nothing else would dispose it. A box piece rebuilds its geometry when its size changes, and disposes the box it replaces at that moment. A box geometry piece gives its mesh back the geometry the mesh held before the box when it unmounts, if the mesh still holds the box; a geometry the parent handed the mesh meanwhile is left in place. The piece disposes only its own box, so a mesh never keeps drawing a disposed box. A material piece hands its mesh back the material it drew before it mounted, unless the mesh has since been handed another material, which it keeps drawing. A piece never disposes a resource it was handed, including an object a ref or getter yields, and it never clones the object it attaches. A transform a piece is given is written onto that object's position, rotation, scale, visibility and render order, so a changed prop moves the object itself. `SceneObject` follows its object: when the ref or getter yields a new one, the piece detaches the one it replaces and attaches the new one. A group's `userData` is followed the same way, a changed record replacing the group's and a withdrawn one falling back to the group's own. A mesh's `geometry` and `material` props hand it resources it draws, and `SceneMesh` never disposes either. The geometry and material the mesh makes for itself are its own, which the piece owns and disposes; a prop withdrawn to undefined falls back to the mesh's own geometry or material, so the mesh never keeps drawing a resource it no longer holds. A mesh's `isCastingShadow` and `isReceivingShadow` flags set the mesh's shadow flags as they are given, and its `userData` record is the mesh's user data, falling back to the mesh's own when withdrawn, as a group's record is set on the group.

The host marks its registry disposed before clearing the frame lists, cameras and draw override. A queued tick or resize then leaves the renderer alone. If a frame callback unmounts the host, that frame stops before drawing. Stopping the loop and releasing the renderer start in the same tick. A piece's teardown removes its object and disposes its owned resources. Each step is idempotent, so the two sides may run in either order. A piece's scope can end before the host's, or after it, and each resource is released once either way.

## Errors

- `SceneParentMissingError`: a piece has no canvas or group above it, or the host called a piece composable in its own setup.
- `SceneCameraMissingError`: a frame drew with no camera mounted under the canvas.
- `SceneNotReadyError`: a renderer was read before its canvas was ready or after the scene was torn down, or the canvas never mounted.
- `SceneNoAreaError`: a canvas's box had no area after layout, so the canvas keeps its last size. It is reported once through `onError`.

## Decisions

- **Renderless single-file components, with a composable that attaches the object.** Custom elements standing in for the objects were rejected: a Vapor template sets each prop by `key in el`, and an element that has not upgraded takes an array prop as an attribute string.
- **Each canvas owns its registry.** Nothing lives at module scope, so two canvases share no frame, camera or draw.
- **Done is measured, not declared.** A conversion is judged on the three named measures against the build it replaces.

## Not covered

- Reproductions against TresJS itself: TresJS is removed, so each defect's regression test runs against the package only, and its failure is shown by reverting the fix.
- Hot module reload behaviour (rule 15), which a Vite run checks, not a unit test.
- Pointer events and raycasting, which no scene here uses, so the audit rows for them are not applicable.

## Key files

| File                                                                       | Role                                                                                             |
| :------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `packages/vue-threejs-headless/src/components/SceneCanvas.vue`             | the canvas host: its wrapper and `<canvas>`, its `ready` and `error` events, and its pieces slot |
| `packages/vue-threejs-headless/src/composables/useSceneCanvas.ts`          | the mount order, renderer init, resize observer and teardown of one canvas                       |
| `packages/vue-threejs-headless/src/internal/services/createSceneLoop.ts`   | the frame: one clock, the frame list, the draw, the ready signal and manual advance              |
| `packages/vue-threejs-headless/src/internal/services/attachSceneObject.ts` | the attach, detach and transform of a piece's object                                             |
| `packages/vue-threejs-headless/src/composables/useSceneOwned.ts`           | the one path that disposes what a piece created                                                  |
| `packages/vue-threejs-headless/src/composables/useSceneFrame.ts`           | a frame callback, kept in priority order until its piece unmounts                                |
| `packages/vue-threejs-headless/src/components/SceneMesh.vue`               | the mesh a geometry or material piece draws into, and the pieces beneath it                      |
| `packages/vue-threejs-headless/src/components/SceneBoxGeometry.vue`        | the box geometry a mesh draws, rebuilt on a size change                                          |
| `packages/vue-threejs-headless/src/components/SceneStandardMaterial.vue`   | the material a mesh draws while the piece is mounted                                             |
