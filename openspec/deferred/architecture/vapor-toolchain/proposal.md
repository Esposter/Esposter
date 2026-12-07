# Vapor Toolchain

## Why

Nothing converts to Vapor until the compiler, the type check, the formatter, the linter, the test runner and Nuxt all accept a Vapor component. Vize does all of those jobs here, and it documents Vapor as experimental, so the repo does not yet know whether a Vapor component survives each job. The same release line that adds Vapor also rewrites reactivity for every component, and that rewrite should be taken, and shown green, before any component changes mode.

## What changes

- The Vue catalog entry moves onto the 3.6 release-candidate line and the whole touched suite runs green with every component still virtual DOM.
- A throwaway Vapor component is pushed through every job Vize does, and the result is written into the design as a matrix. A failing job becomes a filed upstream issue, or a task here.
- Nuxt's Vapor interop switch is enabled, with zero Vapor components, and the app is driven in a browser.
- The lint rule that rejects Vue-internal syntax Vapor does not support is enabled, since the tree holds none of it.

## Capabilities

- "vapor-toolchain": a Vapor component and a virtual-DOM component render inside one another, and Vapor-only syntax errors are caught at lint time.

## Impact

BREAKING only in what the reactivity rewrite changes for existing tests, which the first task answers. No runtime behaviour changes for a user, since no component is converted. The marker rule that rejects every component without a mode is not enabled here, since it would fail the whole tree, and it is the components part's last step.
