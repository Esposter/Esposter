# Vapor migration

Move the repository onto Vue's Vapor compilation mode one package at a time, with the virtual DOM kept beside it through Vue's interop, so every existing component keeps working while a Vapor component is added and measured.

## Why now

The [deferred Vapor program](../../deferred/architecture/vapor-mode-program/design.md) waited for a stable Vue 3.6, and its own revisit trigger was that the catalog reaches the 3.6 line. The line is still a release candidate, and the owner has chosen to take it: the repository already pins a Nuxt 5 nightly and tsrs and Drizzle release candidates, so a pre-release pin is the accepted practice here. The program's reasoning for waiting, that a converted tree would wait on tools still moving, is answered by keeping the virtual DOM on: no component converts until a measured gate passes.

## What changes

- **Phase 0, the pin and the interop.** The catalog moves `vue` and `@vue/compiler-core` to the 3.6 release candidate. The app installs Vue's interop plugin through Nuxt's own option, and the test harness installs it on every mount. No component changes its compile mode.
- **The enforcer for the marker.** No component may name `vapor` on its script block, since Vapor is switched by an option on the package or the app. A repository scan fails on a marked file.
- **Phase 1, one pilot package.** `vue-threejs-headless` is the smallest package with components that no app imports. It is switched on by its own option and kept only if every measured gate passes.
- **Phase 2 package, genshin-world.** Its option is measured after the pilot, with the same gates and its numbers recorded in the design. No component converts by hand.
- **Phase 2, a plan.** The conversion order of the app's components is written down, each batch gated on the pilot's numbers. Nothing is converted by this change.
- **A bundle check for a Vapor-only app.** The check that the virtual-DOM renderer leaves the client bundle is designed here and proven on a scratch build.

## Capabilities

- `architecture/vapor-migration`: the option-only switch, the client interop, the Vue pin, the Vapor-only bundle check, and the pilot's gates.

This change is not breaking: no component's behaviour changes, and the virtual DOM stays the default for every package and the app.
