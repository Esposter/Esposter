# vue-phaserjs

`packages/vue-phaserjs` (npm `vue-phaserjs`) integrates the Phaser game engine with Vue. Instead of imperatively creating and mutating Phaser game objects, you compose a game from Vue components: mount a `<Sprite>` and a sprite appears in the scene, change a reactive property and the live game object updates, unmount the component and the object is destroyed.

## Key concepts

- **Game object components** — one Vue component per Phaser game object type, from the scene shell (`<Game>`, `<Scene>`) through the sprite/container/text set to the shapes and media; `ls packages/vue-phaserjs/src/components` is the current list. Each creates its Phaser object once its scene has created (on the next tick when mounted into a scene that is already ready), hands it to its `onComplete` prop for imperative follow-up work, and destroys it on unmount.
- **SetterMap / configuration** — components take a `configuration` object; a per-type SetterMap maps each configuration key to the matching Phaser setter, so mutating a reactive configuration property calls the right setter on the live game object. Every key the SetterMap names is watched, so a key left out at creation still reaches the object once it is given, and a key left out or set to `undefined` keeps the object's own value. `useInitializeGameObject` implements this creation → setter-binding → cleanup pipeline for every component.
- **Lifecycle hook composables** — `onCreate`, `onUpdate`, `onNextTick`, and `onShutdown` register handlers against the injected scene key, mirroring Phaser's scene lifecycle inside Vue components. A handler a component registers from its setup ends with that component, except `onShutdown`: a shutdown is the scene's own teardown, so it still runs after the component has unmounted.
- **Pinia stores** — `usePhaserStore` (game instance, scene switching, parallel scenes), `useCameraStore` (fades), `useInputStore` (input gating), and `useTextStore` (default text style). Phaser objects held in stores are wrapped in `markRaw` so Vue never proxies engine internals.

The library is mature — there is no active roadmap, and its open items are listed at the foot of this page. Ideas for new components or composables were evaluated and settled in [rejected](../../rejected/vue-phaserjs/) (one page per idea); most Phaser primitives that don't map to a Vue component hierarchy are intentionally left as imperative calls on the object received from `@complete`. The remaining unwrapped game-object types are [deferred](../../rejected/vue-phaserjs/remaining-gameobject-components/design.md) until a scene needs one.

The pointer helpers a scene uses beside its components — the click outside behind `@clickoutside`, a slider thumb and a four-way virtual joystick — are [input](input/design.md).

Every component is exercised against a real headless Phaser game rather than a mock — [testing](testing/design.md) covers how, and what that buys.

## Open

- [ ] **The scene shell's teardown is hand-written** — no source yet for a replacement. `Scene.vue` and `Game.vue` tear down in `onUnmounted`, the one removing the scene's shutdown listener and the other destroying the game, rather than through a scope as the scene pieces of `vue-threejs-headless` do. Done when a change of its own reviews the shell's teardown.
