# Resource cleanup and the primitives that own it

Read when a composable or component sets up something that outlives a single tick — an interval, a listener, an observer, a pan/zoom surface — or when deciding _when_ to tear one down.

## Every primitive exists because the second copy loses its teardown

A setup/teardown pair written by hand is correct the first time and wrong the third: the pair drifts apart across components, and the copy that lost its `clearInterval` or its `removeEventListener` is the one that fires into a destroyed component. Reach for the primitive.

- **A mount-scoped interval is `useWorkerInterval(callback, intervalMs)`**, never a hand-written `setInterval` in `onMounted` plus a `clearInterval` in `onUnmounted`. It schedules on the page's worker timers (`getWorkerTimers`), so the interval keeps firing in a backgrounded tab; VueUse's `useIntervalFn` is the main-thread one, correct where throttling is fine. An interval armed by an event rather than by mounting — a recorder starting, a countdown beginning — still owns its own id.
- **Pan and zoom is `usePanZoom`** (`apps/web/app/composables/shared/usePanZoom.ts`), never hand-rolled scale/offset refs and pointer handlers. `createPanzoom` in `@esposter/shared` covers the whole surface (`minScale`/`maxScale`, `panOnlyWhenZoomed`, `step`, wheel and pinch). It owns the instance for whichever element its target currently holds, mirrors the scale into a ref so a template can read `isZoomed`, and disposes with the scope; the call site keeps only its own policy — a ctrl-wheel gate, a control strip, a snap back to centre at the fitted size.
- **A scene piece's three.js resources are owned through `useSceneOwned`** (`packages/vue-threejs-headless/src/composables/useSceneOwned.ts`, imported from `vue-threejs-headless`), never disposed by hand: `own(resource)` returns the resource and disposes it once when the scope ends (at once, if the scope has already ended), and a resource another owner hands in is never passed to `own`, so the piece leaves it alone.
- **A scene piece reads no store**: what it draws from arrives as props, and a value that changes under it (the ground's height function) is derived once in a store and handed down, so the piece mounts under a bare canvas in a test. `scripts/src/workspace/templates/sceneComponentStores.test.ts` fails a component that imports `vue-threejs-headless` and calls a store, the session root excepted.
- **A scene piece reads no store**: what it draws from arrives as props, and a value that changes under it (the ground's height function) is derived once in a store and handed down, so the piece mounts under a bare canvas in a test. `scripts/src/workspace/templates/sceneComponentStores.test.ts` fails a component that imports `vue-threejs-headless` and calls a store, the session root excepted.
- Otherwise prefer a VueUse composable over a manual listener, and clean up in `onUnmounted` whatever is left: intervals, timeouts, animation frames, listeners.

## Unmount is the teardown trigger, not "currently unneeded"

An observer or listener set up once at setup stays for the component's life. Don't add a `watchEffect` that stops and re-creates it as some flag flips.

An `IntersectionObserver` is the clearest case: on a `display: none` element it reports not-intersecting and goes quiet on its own, so `v-show` plus a permanent observer already costs nothing, while the stop/restart version adds a re-observation race for no saving (`apps/web/app/components/Styled/Waypoint.vue`, and the `pagination` skill, `references/cursor-pagination.md`). Where a resource genuinely must not exist yet, use the composable's own defer option rather than a teardown cycle.

## Call the composable at setup, never inside a callback

A composable invoked from a `watch` handler, an event handler or a `.then` runs outside the component's effect scope, so its `tryOnScopeDispose` cleanup never registers — the timer, listener or observer outlives unmount and fires into a destroyed component, and a fresh one leaks on every invocation.

Instantiate once at setup with the composable's own defer option (`useTimeoutFn(fn, ms, { immediate: false })`) and call the returned `start`/`resume` from the callback.

## Own teardown through the scope, never the instance

A component of the compile mode that renders without a virtual DOM has no instance object to read, and Vue returns null from the instance getter there on purpose, so a composable that captures the instance to hand a hook as its target silently registers nothing in such a component. The scope is the same in both modes, so the rule is the one that never needed the instance.

- **Register a hook in the setup frame, before the first await.** A hook registered behind an await has no frame, so what must act on mount reads a flag instead: `useIsMounted` is registered in the frame and read by whatever continues later, and `getOnlineSubscribableContext` hands that flag over with the scope.
- **Tear down through a captured scope.** Capture `getCurrentScope()` before the await, then run the later work in `scope.run(...)`, where a watch, a listener or an `onScopeDispose` belongs to the owner and stops with it. A watch made that way needs no manual `stop` and no unmount hook.
- **A composable that needs the parent's attributes reads them through the attributes API**, never off the instance.

The audit that made these rules found every instance read in the app was one of these two purposes, so no other replacement exists to reach for.
