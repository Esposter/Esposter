# Anime carousel fallback

## Why

`components/Anime/Carousel.vue` writes the same skeleton twice: a `div size-full relative` around a `UiSkeleton inset-0 absolute`, once as the `Suspense` fallback and once as the `ClientOnly` fallback. Review `8755349ef139..dd445a159b0a` flagged the copy as duplication. Vue's templates have no snippet that two `<template #fallback>` blocks can share, so removing it means a new component or a choice to keep the two fallbacks.

## What Changes

Decision: keep both fallbacks. Neither wrapper is redundant, so the skeleton is not extracted.

- `ClientOnly`'s fallback is the server render and the first client render. Its default slot renders only after `onMounted` (`apps/web/node_modules/nuxt/dist/app/components/client-only.js`), so the server emits only the fallback. Removing `ClientOnly` would not leave the `Suspense` to supply the skeleton: a server-side `defineAsyncComponent` awaits its loader during setup (`@vue/runtime-core`, the `isInSSRComponentSetup` branch), so the server would render the Desmos drawing, and `@vue/server-renderer`'s `ssrRenderSuspense` renders only the default content, never the fallback.
- `Suspense`'s fallback is the wait for a drawing's chunk after `ClientOnly` has mounted (`@vue/runtime-core`'s `mountSuspense` shows the fallback while `suspense.deps > 0`). By then `ClientOnly`'s fallback is gone, so it cannot cover this wait.

The two fallbacks cover two moments that never overlap. A shared skeleton would need either a new `Anime` component or a `v-if` on a mounted flag, both heavier than the copy they remove: the skeleton is a `div` around one `UiSkeleton`, two elements, which does not earn a component (the `over-engineering` skill).

The page's behaviour does not change, so the change carries no spec delta. The reason is recorded in the anime spec's Notes.
