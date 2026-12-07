# Vapor Mode Program

## Why

Vue's Vapor mode compiles a single-file component to direct DOM operations with no virtual DOM, and the 3.6 release line has declared its feature set complete and entered its release-candidate phase. Esposter is not in production, so the cost of being early is low, and the cost of being late is a thousand-component codebase that was written against an instance model Vapor does not have. The same release line also rewrites the reactivity package, which every component gains whether or not it opts into Vapor.

The request behind this program was to move the whole app to Vapor with a configuration flag. The research behind it found that the flag is one lever of four, and that two things the request assumed are not yet true: Nuxt runs Vapor only beside a virtual-DOM app root, and Vuetify 0's components are virtual-DOM components that Vapor reaches through an interop plugin. The program therefore has an honest target, a measured gate before the expensive step, and a stop outcome that is written down rather than improvised.

## What changes

- The Vue catalog entry moves onto the 3.6 release-candidate line, and the first thing that ships is the reactivity rewrite with every component still in the virtual DOM.
- Vize, which compiles every component here, is probed for Vapor in each of its roles, Nuxt's Vapor interop is switched on, and a lint rule makes every new component state whether it is Vapor.
- The few places that read the component instance stop doing so, so a composable behaves the same under both modes.
- The component tests stop reaching into instances, so they can mount a Vapor component and a virtual-DOM one the same way.
- Components the repo owns are converted region by region, behind a benchmark of the interop boundary, until only the ones tied to a custom renderer or rendering no DOM remain in the virtual DOM.

## Capabilities

- "vapor-toolchain": the version, the Nuxt switch, the lint rule and the checks that keep a mixed tree honest (change "architecture-vapor-toolchain").
- "instance-free-composables": composables that need no component instance (change "architecture-vapor-instance-free").
- "vapor-test-harness": component tests that assert through the DOM rather than through an instance (change "architecture-vapor-test-harness").
- "vapor-components": which components are Vapor, where the boundary sits and what it costs (change "architecture-vapor-components").

## Impact

BREAKING for the test suite: component tests that call a mounted component's emit or read its props through the wrapper are rewritten. The Phaser event composable reads the attributes API in its own frame instead of the instance, so its callers change nothing. No stored data, procedure or schema changes. The built pages for each capability are written when its part ships, and the program folder is removed when the last part is archived.
