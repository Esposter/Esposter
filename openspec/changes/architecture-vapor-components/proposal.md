# Vapor Components

## Why

This is the step the program exists for: the components the repo owns compile to direct DOM operations instead of virtual-DOM diffs. It is also the step that can lose, because every component in the app wraps a Vuetify 0 component that is still virtual DOM, and Vuetify 0's own measurements put the interop boundary at tens of percent of mount time and heap when it sits inside a repeated region. So the change opens with a benchmark whose outcome decides how the conversion runs, and it ends with a lint rule that makes the result permanent.

## What changes

- A benchmark of a repeated list region measures the boundary three ways, and its outcome picks the conversion order.
- Components are marked Vapor region by region under a ledger, with the components bound to a custom renderer, built on virtual-DOM nodes by design or rendering no DOM exempted by directive and reason.
- A component whose element is read through a template ref exposes it.
- Published packages with components convert after the app, each README stating the interop requirement.
- When the ledger is empty, the marker rule makes a component without a stated mode a lint error.

## Capabilities

- "vapor-components": every component states its mode, exemptions carry a reason, and an element read through a ref is exposed.

## Impact

BREAKING for consumers of the published component packages, which need Vue's interop plugin when their app root is virtual DOM. No stored data, procedure or schema changes. The bundle-size record shows what interop adds, and the program claims no baseline-size gain.
