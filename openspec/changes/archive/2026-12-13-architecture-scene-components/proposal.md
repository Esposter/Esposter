# Scene Components

## Why

The Genshin world's three.js scene is written two ways at once. Some objects are declared as TresJS tags, and about fifty are built in script and mounted through `primitive` wrappers. Every component then disposes what it built by hand, with more than a hundred dispose calls spread across about fifty files. The scene also depends on TresJS's custom renderer, which is a virtual-DOM renderer that has no Vapor form, so the scene is the one part of the app a later move to Vue's Vapor mode cannot convert.

## What changes

- A scene piece is an ordinary single-file component that renders no element of its own. A composable attaches its three.js object to the parent object it receives through provide and inject, and removes it when the component's scope ends.
- The ownership of a resource decides its disposal: a piece disposes what it created and never what it was handed.
- Per-frame values are written to three.js objects and uniforms in the render loop, never to Vue state that a template reads.
- The Vue layer lives in a new headless package, and `genshin-engine` stays free of Vue.
- Four phases, each with a gate: probes that commit nothing, cleanup that pays with or without the rest, a pilot on one small scene, then the remaining scenes and the removal of TresJS and `tresjs-nuxt`.

This change does not make the Genshin world's frames faster. It removes boilerplate, gives disposal one rule, and removes one blocker to a Vapor tree.

## Capabilities

- "scene-components": how a scene piece attaches, detaches and disposes its three.js object, how frame values reach it, and what the pilot and removal gates measure.

## Impact

The published `tresjs-nuxt` package is deprecated on npm in phase 3 by the owner's hand; its unpublish is [deferred](../../../deferred/architecture/tresjs-nuxt-npm-unpublish/design.md). No user-visible behaviour changes: every phase that changes a scene keeps its parity captures unchanged.
