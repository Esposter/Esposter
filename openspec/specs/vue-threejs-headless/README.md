# vue-threejs-headless

`packages/vue-threejs-headless` (npm `vue-threejs-headless`) is the Vue layer of the Genshin world's three.js scene. It gives a canvas its context and render loop, and it attaches each scene piece's object to the parent above it and disposes what the piece owns. It ships single-file components over these composables: a scene piece renders nothing and calls its composable, and the canvas host renders its wrapper `div` and its `<canvas>`.

The package's capabilities, each with its own design page:

- [Scene pieces](scene-pieces/design.md) covers the canvas and its mount order, the render loop and its owed frames, the attach-and-dispose of each piece's objects, and the teardown in either order.

The Genshin world's scenes are all built on the package, and none imports TresJS.

## Upstream

The library the package replaces is `Tresjs/tres`, with `Tresjs/cientos` for its helpers. Both trackers are read in full in [the upstream audit](upstream/design.md): every issue, open and closed, is named once and given one typed verdict with its evidence. The rules in the audit's last section are the constructions the [scene pieces](scene-pieces/design.md) page sets out, and each in-scope verdict names the rule that excludes it.

Each in-scope defect has a regression test in the package's suite, named by its issue number in a `// Upstream:` comment above it, and each `MUST` row either has one or carries its reason in the audit. TresJS is no longer installed, so these tests run against the package alone and fail with their fix reverted.

## Sources

- The TresJS repository, `Tresjs/tres` and `Tresjs/cientos`, whose issues and pull requests the audit reads.
- three.js's `WebGPURenderer` through `three/webgpu`, for its `init`, `setAnimationLoop`, `setSize` and `dispose`.
- Vue's `provide`, `inject` and `effectScope`, which the attach composable runs on. Its Vapor behaviour is what the package's tests check, mounted with `experimentalVapor`, on the Vue 3.6 release candidate the workspace pins.
