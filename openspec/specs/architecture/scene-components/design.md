# Scene Components

The Genshin world's three.js scene is a tree of scene piece components. Each piece renders no element, attaches the object it makes to the parent it is nested in, and disposes what it created. The package that holds the mechanics is `vue-threejs-headless`, described on [the scene pieces page](../../vue-threejs-headless/scene-pieces/design.md); this page is the standard the world and the app's Visual scene follow on top of it. No file in the repository imports a TresJS package.

## How it works

```mermaid
flowchart TD
  STORES["Stores, read by the session root"] -->|"props: what a piece draws"| PIECE["Scene piece, renders no element"]
  CANVAS["Scene canvas: context and scene"] -->|"provided to nested pieces"| PIECE
  PIECE -->|"attaches in setup"| TREE["Object in the parent's children"]
  PIECE -->|"frame callback writes fields"| TREE
  PIECE -->|"own: each resource it created"| DISPOSE["Disposed once at unmount"]
  TREE -->|"scope ends"| DETACH["Detached from the parent"]
```

A piece's template is where the scene's hierarchy is written: a piece sits under the group or the canvas it belongs to, and its setup attaches the object it makes, so the scene graph follows the template. Three rules hold for every piece.

- **Attach and detach.** The attach applies the piece's transform props to its object on mount and on each change, and removes the object when the piece's scope ends. An object that arrives after setup attaches on arrival, and is released at once when the piece has already gone.
- **Frame values reach the object.** A piece that moves each frame registers a frame callback and writes its object's fields or a uniform. No template reads a per-frame value, so a frame re-renders no component. A write that should happen only when its inputs change runs through `useWriteOnChange`, which compares each input by identity with the one it last wrote. A frame whose `checkIsGiven` is false writes and clears, so the next true frame writes again.
- **Disposal follows ownership.** Each geometry, material or texture a piece creates is passed through `own`, which disposes it once when the piece's scope ends. A resource a piece is handed is never passed to `own`, so the owner that made it stays the only one to dispose it.

The package and the Genshin world's build compile as Vapor. The app's own build stays in Vue's interop mode (`VUE_RENDER_MODE` in `apps/web/configuration/vue.ts`), so its virtual-DOM renderer stays in the client bundle. The world's canvas is mounted by the session root. Its first child reads the canvas context and emits it up, and runs the frame-drawn callbacks, so the session's camera store reads the camera and advances the canvas through the context rather than through a component instance.

## Decisions

- **Scene components take what they draw from as props, and read no store in setup.** A component that imports the scene package reads no store, so it mounts under a bare canvas in a test. The session root is the one exception: it reads the stores and hands them down. The rule is held by `scripts/src/workspace/templates/sceneComponentStores.test.ts`. Rejected: a scene component reading a store at mount, which would need a session for every test of a scene.
- **Per-frame values are plain writes.** Rejected: a ref written each frame and read by a template, since every write re-renders the component that reads it.
- **Write-on-change takes its inputs as getters.** `useWriteOnChange` reads each getter once a frame into a copy it keeps, so a piece declares no tuple and a frame builds no array. Rejected: a per-call reader that fills a tuple the piece declares, since the copy would stay in each piece, and a keyed record, which still needs each value written into it.
- **A sight trail's visibility is written with its ribbon.** `SightTrails` sets its mesh's visibility in the same frame write that rewrites the ribbon, since the ribbon's count decides it. Rejected: a transform getter for it, since a getter applies visibility through a Vue watcher, a frame after the ribbon was written. `Interactables` and `Enemies` write no position or visibility to their proxies, so they take no transform getter; `Enemies` takes the ground's height function, read as the two readers above describe.
- **Windrise keeps two ground readers.** `getGroundHeight` reads the current height at each call and never changes identity, and `getCurrentGroundHeight` is the height function itself, which changes identity when the ground does. What is drawn once and held takes the second, and is written again when it changes: enemies, wildlife, sight trails, landmarks, stand-ins and the resident spots' cached heights. What reads the ground afresh each frame, the body and the camera among them, takes the first. Rejected: one function for both, since a stable one tells a held drawing nothing and a changing one would hand the body a new ground to hold.
- **The engine stays free of Vue.** `genshin-engine`'s manifest names no Vue or TresJS package. Rejected: scene pieces inside `genshin-engine`, which would break that rule, and scene pieces inside `genshin-world` alone, which would leave the attach rule with one consumer to hold it.
- **A redesign, not a port, and no TresJS name.** The package's exports are designed for the scenes here, and none is a TresJS name or re-exports one. Rejected: porting TresJS's API, whose shape serves its own renderer, and an alias or adapter that keeps TresJS names working, which would be compatibility debt.
- **No custom compiler and no framework change.** Rejected: a compiler that emits the scene, since it would track the Vue compiler's jobs on every release, and a rewrite of the scene in another framework.
- **Vapor-first, and no reliance on render order.** The package and the world's build compile as Vapor, and no piece relies on a parent tearing down after its children, which Vapor reverses, or on an instance surviving a template hot reload, which Vapor does not keep. Rejected: waiting for Vue to offer a custom renderer under Vapor, since the pieces need no renderer, and designing around the virtual DOM's teardown order.
- **Scene-layer changes are judged on measures, not bytes.** A change to the scene layer is judged on its parity captures, its frame time and the absence of TresJS imports. Rejected: judging a change by its bundle size. The size is recorded in the [bundle size record](../bundle-sizes/design.md), which is not a gate, since a built file's size counts every module the build puts in it, so a scene's share of the number moves with whatever else shares its file.
- **The batch gate for a converted scene.** A converted scene passes when its pairwise difference from its baseline is within the spread of the untouched tree measured in the same session, which is a control series of five runs, and when its before and after captures are opened and read by eye, with what was seen recorded beside the figures. A difference outside that spread, or one visible in the images, still fails, and the bounds in `scripts/src/services/genshinParity/scenes/constants.ts` are not loosened for it. Rejected: the fixed bound alone, which sets the noise a scene may show without measuring the noise the same session shows.

## Key files

| File                                                                        | Role                                                                                         |
| :-------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| `packages/vue-threejs-headless/README.md`                                   | the package's own statement of its surface                                                   |
| `packages/genshin-world/src/components/World/Session/Canvas/Index.vue`      | the world's scene canvas, mounted by the session root                                        |
| `packages/genshin-world/src/components/World/Session/Canvas/Loop/Index.vue` | the canvas's first child: reads the context, emits it up, and runs the frame-drawn callbacks |
| `packages/genshin-world/src/store/session/camera.ts`                        | the session's camera, fed the canvas context as it mounts                                    |
| `packages/genshin-world/src/components/Login/Scene/Index.vue`               | the login scene, whose door and camera move in a frame callback                              |
| `packages/genshin-world/src/composables/useWriteOnChange.ts`                | per-frame writes that run when an input changes by identity                                  |
| `packages/genshin-world/src/composables/useDrawnGeometries.ts`              | the geometries a piece draws, disposed on change and at unmount                              |
| `packages/genshin-world/src/services/scene/createSceneRenderer.ts`          | the engine's renderer on a scene canvas                                                      |
| `packages/genshin-world/src/components/World/Windrise/Index.vue`            | the ground readers the Windrise scene's pieces take                                          |
| `packages/genshin-world/tsdown.config.ts`                                   | the world's build, which sets Vapor compilation                                              |
| `packages/genshin-engine/package.json`                                      | the engine's dependencies, which name no Vue or TresJS package                               |
| `apps/web/app/components/Visual/Gem/Controls.vue`                           | the gem's orbit controls, a piece that drives the canvas's camera in a frame callback        |
| `apps/web/app/components/Visual/Gem/Index.client.vue`                       | the app's Visual scene, the package's second consumer                                        |
| `apps/web/configuration/vue.ts`                                             | the app's render mode, held at interop                                                       |
| `scripts/src/workspace/templates/sceneComponentStores.test.ts`              | holds the scene components to read no store                                                  |

## Notes

- A piece's template is empty or a slot, so it adds no element to the page.
- The follow camera's starting facing is set by one call at its caller, `World/Character`, outside the engine. The engine's unit test stays green with that call removed, so the caller's browser test (`packages/genshin-world/src/components/World/Character/Index.browser.test.ts`) is the proof.

## Sources

- [Vue core](https://github.com/vuejs/core), the Vue team's repository, for the Vapor compilation mode the package and the world's build use.
