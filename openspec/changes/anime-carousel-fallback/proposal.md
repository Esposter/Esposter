# Anime carousel fallback

## Why

`components/Anime/Carousel.vue` writes the same skeleton twice: a `div size-full relative` around a `UiSkeleton inset-0 absolute`, once as the `Suspense` fallback and once as the `ClientOnly` fallback. Review `8755349ef139..dd445a159b0a` flagged the copy as duplication. Vue's templates have no snippet that two `<template #fallback>` blocks can share, so removing it means a new component or a choice to keep the two fallbacks.

## What Changes

Decide between two options and apply the one chosen:

- Extract the skeleton into a small `Anime` component that both fallbacks render, or
- keep both fallbacks, because `Suspense` covers the drawing's async load and `ClientOnly` covers the server render and the first client mount, and record that reason in the anime spec.

It carries no spec delta. The page's behaviour does not change either way.
