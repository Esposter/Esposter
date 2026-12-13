# vue-threejs-headless

[![Apache-2.0 licensed][badge-license]][url-license]
[![NPM version][badge-npm-version]][url-npm]
[![NPM downloads][badge-npm-downloads]][url-npm]
[![NPM Unpacked Size (with version)][badge-npm-unpacked-size]][url-npm]

Headless Vue components and composables over three.js: a canvas, its render loop, and the attach and dispose of each scene piece's objects, with no styling of its own.

Use it through a bundler, such as Vite or Nuxt, in the browser. The browser build is compiled Vapor code. Node takes the `node` export condition of the root entry instead: a server build of the same components that renders each one to a string, and that a Vapor browser build hydrates without a mismatch.

Design notes live in [the specs](https://github.com/Esposter/Esposter/tree/main/openspec/specs).

## Table of Contents

- 🧩 [Key Exports](#key-exports)
- 🚀 [Getting Started](#getting-started)
- ⚖️ [License](#license)

---

## <a name="key-exports">🧩 Key Exports</a>

- `SceneCanvas` is the canvas host: it renders one wrapper `div` around its `<canvas>`, which fills its parent by default and is the element the resize observer watches, and it renders its default slot once its renderer is ready. It emits `ready` once its first frame draws, and `error` for each failure it logs to the console: a renderer that cannot be made or initialised, a renderer whose `setAnimationLoop` throws when the loop starts, when its mode changes or when it is stopped at teardown, a renderer whose `dispose` throws when the canvas tears down, a canvas that never mounted, a frame that throws, a frame with no camera, and a box with no area after layout. Every option it takes has a default, so a bare `<SceneCanvas>` draws with WebGPU, multisampled, ACES Filmic tone mapped and cleared opaque, as the TresJS canvas it replaces drew.
- `SceneGroup`, `SceneObject`, `SceneMesh`, `ScenePerspectiveCamera`, `SceneAmbientLight` and `SceneDirectionalLight` are the scene pieces that attach an object to the one above them. `SceneGroup`, `SceneObject`, `SceneMesh`, `ScenePerspectiveCamera` and `SceneDirectionalLight` take the transform props `position`, `rotation`, `scale`, `isVisible` and `renderOrder`, and `SceneAmbientLight` takes only `intensity`. `SceneBoxGeometry` and `SceneStandardMaterial` attach nothing: each gives the `SceneMesh` above it its geometry or its material. `SceneMesh` also takes the `geometry` and `material` it draws, which it never disposes, its shadow flags `isCastingShadow` and `isReceivingShadow`, and the `userData` record it is given.
- `useSceneCanvas(canvas, options)` is the composable under `SceneCanvas`, for a host written in script. It returns the context its pieces read.
- `useSceneContext()`, `useSceneObject`, `useSceneGroup` and `useSceneCamera` are the composables the pieces call, and `useSceneOwned` returns the `own` function that disposes what a piece created.
- `useSceneFrame(callback, priority?)` runs a callback before each draw, lowest priority first, `useSceneFrameDrawn` runs one after the draw, and `useSceneDraw` replaces the draw.
- `SceneRoot` makes an object other than the canvas's scene the parent its pieces attach to, and attaches nothing itself.

## <a name="getting-started">🚀 Getting Started</a>

```bash
pnpm i vue-threejs-headless
```

## <a name="license">⚖️ License</a>

Licensed under [Apache-2.0][url-license].

[badge-license]: https://img.shields.io/github/license/Esposter/Esposter.svg?color=blue
[url-license]: https://github.com/Esposter/Esposter/blob/main/LICENSE
[badge-npm-version]: https://img.shields.io/npm/v/vue-threejs-headless/latest?color=brightgreen
[url-npm]: https://www.npmjs.com/package/vue-threejs-headless/v/latest
[badge-npm-unpacked-size]: https://img.shields.io/npm/unpacked-size/vue-threejs-headless/latest?label=npm
[badge-npm-downloads]: https://img.shields.io/npm/dm/vue-threejs-headless.svg
