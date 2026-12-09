# vue-threejs-headless

[![Apache-2.0 licensed][badge-license]][url-license]
[![NPM version][badge-npm-version]][url-npm]
[![NPM downloads][badge-npm-downloads]][url-npm]
[![NPM Unpacked Size (with version)][badge-npm-unpacked-size]][url-npm]

Headless Vue composables over three.js: a canvas, its render loop, and the attach and dispose of each scene piece's objects, with no markup of its own.

Design notes live in [the specs](https://github.com/Esposter/Esposter/tree/main/openspec/specs).

## Table of Contents

- 🧩 [Key Exports](#key-exports)
- 🚀 [Getting Started](#getting-started)
- ⚖️ [License](#license)

---

## <a name="key-exports">🧩 Key Exports</a>

- `useSceneCanvas(canvas, options)` gives a host its canvas, renderer and loop, and returns the context its pieces read. Its `isReady` gates the pieces.
- `useSceneContext()` lets a piece read the renderer, scene, size or camera of the canvas above it.
- `useSceneObject`, `useSceneGroup` and `useSceneCamera` attach a piece's object to its parent, and detach and dispose it when the piece unmounts.
- `useSceneFrame`, `useSceneFrameDrawn` and `useSceneDraw` run per-frame callbacks before or after the draw, or replace the draw.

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
