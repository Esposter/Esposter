# Vapor Mode Program

Move Esposter onto Vue's Vapor compilation mode in two phases. Pre-prep first: every change that is valid on the current Vue line and removes work the conversion would owe. Then the steps that need the stable 3.6 release, the interop and a measurement, with components last.

## Why deferred

Phase one shipped on the current Vue line and is built: [composables read no instance](../../../specs/architecture/instance-free-composables/design.md) and [component tests read no instance proxy](../../../specs/architecture/instance-free-component-tests/design.md). Every remaining step needs a dependency the repo does not have: the Vue 3.6 line, a Vize that documents Vapor as supported, Nuxt's interop on a tree that converts, and the test utilities' Vapor mount. Doing them now means a release-candidate pin and a tree that waits on tools that are still moving, with no gain the repo can measure before the interop boundary exists.

## Revisit when

Vue 3.6 ships as a stable release and the catalog reaches it through the bump the `dependency-updates` skill owns. Then the three parts come back into `openspec/changes/` as `architecture-vapor-mode-program`, `architecture-vapor-toolchain` and `architecture-vapor-components`, each with its `.openspec.yaml` rewritten, and the toolchain part runs first. The task lists and spec deltas the three parts once carried are re-derived from their designs, not restored; their text is in git at `0eab2d07d390^`, in the changes folders prefixed `architecture-vapor-`, as a reference. The pure-Vapor app stays its own [deferred idea](../pure-vapor-app/design.md).

**Status read.** The newest 3.6 prerelease is still a release candidate, the registry holds no stable 3.6.0, and the catalog's Vue is still on the 3.5 line. The trigger has not fired.

## What works today against what the program adds

Today every one of the repo's single-file components is compiled for the virtual DOM, the catalog sits on the 3.5 line, and nothing in the repo mentions Vapor. The code is friendly to the move in the ways that matter most: no component uses the Options API, JSX, a custom directive, `v-memo` or a per-element lifecycle event, and `defineSlots` and `useTemplateRef` carry the typed contracts that Vapor keeps. The shapes that look like they need work mostly do not, as the pre-prep audit below shows.

The program adds, in phase one, composables and component tests that never read a component instance, and in phase two a stable Vue 3.6 pin with the Nuxt interop switch and a converted component tree with a written boundary.

## Findings that shape the program

The research read the Vue release notes for every 3.6 prerelease, the Vapor roadmap, the Nuxt and Vuetify 0 pages on Vapor, and the status of the test, lint and routing tools. Six findings decide the shape.

- **Vize, not Vue's own plugin, compiles every component here.** The app build, Vitest, each package build, the type-check mapping and the formatter and linter all run on Vize (see [the compiler page](../../../specs/architecture/vize-compiler/design.md)). Vize documents Vapor as experimental in both Vue and Vize, with the marker winning per file and four Vapor lint rules, and whether its type-check mapping and formatter handle a marked component is unrecorded. Every claim the other findings make about Nuxt and Vue assumes Vize compiles Vapor correctly in all five of its roles, so the toolchain part's first gate is a probe of exactly that.
- **The Nuxt flag converts nothing.** The Nuxt option installs Vue's interop plugin and nothing else. A component is Vapor only where its "script setup" carries the `vapor` marker, and the application root stays virtual DOM. Nuxt documents "full Vapor apps are not yet supported" and recommends trying it in a fresh project. The program's target is therefore "every component the repo owns is Vapor, under a virtual-DOM root", never a pure Vapor app.
- **Vuetify 0 is a virtual-DOM library with Vapor-ready composables.** Its guide says its components are classic SFCs reached through the interop plugin and that "Vapor-native v0 builds are the actual fix", while its composables, `useId` included, run unchanged in a Vapor `setup`. It also measured the interop boundary at tens of percent of mount time and heap when it sits inside a repeated region. The repo's own `Ui*` components are exactly that boundary: each takes its behaviour from one Vuetify 0 primitive and sits inside every list row. They already follow the pattern Vuetify 0 recommends, a renderless primitive whose attributes the wrapper spreads onto its own element, so they are thin and not unoptimized, and the [UI library page](../../../specs/architecture/ui-library/design.md) rejects writing the behaviour ourselves, which limits what can replace a primitive.
- **The test tools lag the compiler.** The Vapor roadmap leaves the test utilities unchecked. Their support is an open work-in-progress change behind an explicit mount option, with "props()", wrapper-level "setValue()", shallow mounting and stubs unsupported, and "emitted()" needing the devtools hook. Its open work covers a Vapor root's prop updates and emitted events and a Vapor child's emitted events, but a Vapor child's props cannot be read, and finding a Vapor child from a virtual-DOM root throws for now. The repo mounts components in several hundred test files, most through Nuxt's `mountSuspended`, and a few dozen call the instance proxy directly.
- **`getCurrentInstance` returns null in a Vapor component, on purpose.** Maintainers describe it as intentional, and the focused replacements are only now landing as narrow APIs. A handful of repo sites read the instance, and every other instance read is a test.
- **A custom renderer has no Vapor form.** Neither the release notes nor the roadmap mention one. TresJS builds on Vue's custom renderer, so the components that render inside a `TresCanvas` stay virtual DOM until a source says otherwise. The [scene components change](../../../changes/architecture-scene-components/design.md) moves the Genshin scene off TresJS in its last phase, which ends that boundary.

## Release-note audit

Every 3.6 prerelease was read, and each change that can touch this repo is answered here. A row marked "no site" was checked with a search of the tree.

| Release-note item                                                                                               | Applies                                                                                                                                                                                | Answered by                                                                                                          |
| :-------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| Reactivity rewritten on a signals core, for every app                                                           | Yes, with or without Vapor                                                                                                                                                             | Toolchain: the reactivity rewrite ships first, with no component converted                                           |
| "getCurrentInstance" returns null in a Vapor component                                                          | Yes, a handful of sites                                                                                                                                                                | Instance-free composables                                                                                            |
| Component template refs expose no `$el`, `$props`, `$attrs`, `$slots` or `$refs`                                | Yes, template refs on components and every element-ref helper that reads an element from a component ref                                                                               | Components: a component that needs its element exposes it                                                            |
| Implicit `$slots`, `$props` and `$attrs` may be absent from Vapor template expressions, as the early notes said | A few dozen template reads of `$slots`, `$attrs`, `$emit` and `$props`                                                                                                                 | None needed: the release candidate's own compiler accepts all four, compiling each to a binding of the setup context |
| Components built from render calls or JSX stay virtual DOM                                                      | About fifteen runtime files: a registry of render calls in each of the two editors, the canvas's functional nodes, and the VNode builders behind the page builder and the email canvas | Components: exempt by directive, since both are virtual-DOM nodes by design                                          |
| Third-party composables that read the instance or a component ref's element                                     | Yes, the element helpers are used in many components                                                                                                                                   | Components: the exposed-element rule, with the helpers' own Vapor handling read at the pin                           |
| Options API and `app.config.globalProperties` unsupported                                                       | Options API none, and one dev-script read of the Nuxt app from the virtual-DOM root, which keeps its properties                                                                        | None needed, the read is of the app and not of a Vapor component                                                     |
| Per-element lifecycle events and `v-memo` unsupported                                                           | No site                                                                                                                                                                                | Components: a lint rule rejects both in Vapor files                                                                  |
| Custom directives take a different signature                                                                    | No site                                                                                                                                                                                | Components: a new directive is written in the Vapor form                                                             |
| Event delegation is opt-in and listeners attach directly by default                                             | Yes, as a default we adopt                                                                                                                                                             | Components: no ".delegate" modifier until a profile of a hot list asks for it                                        |
| A slot called to inspect its output is not a safe dry run                                                       | Two test doubles call a slot function, no component does                                                                                                                               | Test harness                                                                                                         |
| Vapor slots passed to a virtual-DOM component need a slot renderer                                              | Yes at the boundary                                                                                                                                                                    | Components: the boundary rule keeps slot content on one side                                                         |
| Suspense is not supported in Vapor-only mode, a virtual-DOM Suspense can hold Vapor components                  | Yes, several components use Suspense                                                                                                                                                   | Components: Suspense stays at a virtual-DOM boundary                                                                 |
| Teleport, KeepAlive, Transition, async components and hydration are supported                                   | Yes                                                                                                                                                                                    | Components: converted with their parents, driven-browser checked                                                     |
| A virtual-DOM component library in a Vapor tree has rough edges                                                 | Yes, Vuetify 0                                                                                                                                                                         | Components: the benchmark and the boundary rule                                                                      |
| New narrow instance APIs and a current-app getter                                                               | Opportunity                                                                                                                                                                            | Instance-free composables: used where they remove a capture, adopted when the pinned release has them                |
| Vapor-aware devtools hooks                                                                                      | Opportunity                                                                                                                                                                            | Toolchain: the devtools remain the tool for reading a Vapor tree                                                     |

## Pre-prep: what stands alone

A change enters pre-prep only when all three hold: it is valid and green on the current Vue line, it is a better or neutral pattern with Vapor out of the picture, and it removes work the conversion would otherwise owe. Anything that needs the stable 3.6 release, the interop, a Vize result or a test-utilities feature that has not shipped is gated and waits in phase two. The necessity audit applied that test to every item the research raised, and its verdicts are recorded so none is proposed again.

| Item                                                                 | Verdict  | Why                                                                                                                      |
| :------------------------------------------------------------------- | :------- | :----------------------------------------------------------------------------------------------------------------------- |
| Composables read no component instance                               | Pre-prep | The scope and a mounted flag are the same in both modes, and the capture of an instance was always the workaround        |
| Component tests read no instance proxy                               | Pre-prep | Clicking the child's own element tests more than faking its event, and the proxy has no Vapor form in Vue itself         |
| Component tests stop reading "props()", "setProps()" and "emitted()" | Gated    | Whether they work is decided by the test utilities' Vapor mount, which has not shipped, so the rewrite waits for it      |
| Templates stop reading `$slots`, `$attrs`, `$emit` and `$props`      | Cut      | The release candidate's compiler accepts all four, probed by compiling a marked component, so the rewrite would be churn |
| Render-call components become templates                              | Cut      | The registry and the canvas are built on virtual-DOM nodes by design, so they are exempt with a stated reason instead    |
| A component exposes its element                                      | Gated    | Only a Vapor component needs it, and it is meaningless before the conversion                                             |
| The stable 3.6 release, the interop switch, the Vize probe           | Gated    | They depend on the Vue release, Nuxt and Vize                                                                            |
| Rebuilding a wrapper on a Vuetify 0 composable                       | Gated    | The benchmark decides whether any wrapper needs it                                                                       |

## How it works

Phase one has no gate, since each of its parts is valid today. Phase two is gated, and its gates are measurements, never dates.

```mermaid
flowchart TD
  P1["Instance-free composables"] --> J["Pre-prep done"]
  P2["Instance-free tests"] --> J
  J --> A["Toolchain part"]
  A -->|"reactivity green, interop on"| D["Boundary benchmark"]
  D -->|"interop at or below baseline"| E["Convert components"]
  D -->|"interop above baseline"| F["Rebuild wrappers its composables cover"]
  F -->|"benchmark rerun"| D
  D -->|"still above baseline"| G["Stop and defer"]
```

The benchmark is the one decision the program cannot make in advance, so its three outcomes are decided here. Interop at or below the virtual-DOM baseline in a repeated region lets the component sweep run over the whole tree. Interop above it sends the `Ui*` wrappers back for a narrower rebuild: only a wrapper whose behaviour Vuetify 0 ships as a composable is rebuilt on it, with the markup written in the repo, and a wrapper whose behaviour only the compound component carries stays virtual DOM and waits for a Vapor-native release, since writing that behaviour ourselves is already rejected. The benchmark reruns after the rebuild. A second failure ends the program in a deferred page whose revisit trigger is Vuetify 0 shipping Vapor-native components.

## Decisions

- **Pre-prep ships on the current Vue line, now.** It needs nothing upstream, and every part of it is an improvement or neutral on its own. Rejected: holding it with the rest of the program, which turns work that is safe today into work that waits on a release.
- **Wait for the stable 3.6 release before phase two.** Pre-prep is the only part valid today, and the repo gains nothing it can measure from a release-candidate pin while Vize, Nuxt and the test utilities are still moving under it. Rejected: taking the release candidate straight after pre-prep, which was this program's earlier direction, because it pins a prerelease and leaves a converted tree waiting on tools that are not finished. Waiting also leaves the interop boundary unexamined until the stable release arrives, which is the accepted cost.
- **Tests change first, under the virtual DOM.** Removing instance proxy reads from the tests is behaviour-preserving, so it lands and runs green before any component converts, and the flip to Vapor then fails only for Vapor reasons. Rejected: converting components and fixing tests as they fail, which mixes two causes in every red run.
- **Templates and render calls are not rewritten.** The compiler accepts the implicit instance properties, and the render-call sites are virtual-DOM nodes by design. Rejected: rewriting them for uniformity, which spends a few dozen files of churn on a problem the probe showed absent.
- **Wait for the test utilities' own Vapor mount, build no harness.** The repo keeps no home-made test infrastructure around a tool that is about to ship the real one. Until it ships, a Vapor component is mounted through the interop plugin inside a virtual-DOM wrapper and asserted through the DOM, the form that works in both modes.
- **A marker per component, enforced by a lint rule, rather than a forced compile mode.** Vue's own plugin has an undocumented option that forces Vapor onto compatible files, and this repo does not compile through that plugin at all. A marker states the mode in the file, both Vue and Vize document it, Vize's linter ships a rule that rejects a file without one, and an exempt file carries a lint directive naming why it is bound to the virtual DOM. Revisit when Vize documents a project-wide option that can also name exceptions, since a build-level rule outranks a lint rule on the enforcement ladder.
- **Published packages follow the app.** Every package that holds components is published with the catalog's Vue range as its peer, so its consumers already need the same Vue line. Its components convert after the app's, and its README says a virtual-DOM consumer installs the interop plugin. Rejected: converting them first, since the app is the consumer that can show whether the boundary holds.
- **The Phaser components stay virtual DOM.** They render no DOM, so Vapor has nothing to speed up in them, and their parent-child links run through provide and inject that nothing has probed under Vapor. Their instance read is removed regardless, so nothing blocks a later conversion. Rejected: converting them for uniformity, which spends a probe and a risk on no gain.
- **Instance-free means no replacement, not a shim.** A composable that read the instance is rewritten to register its hooks synchronously and to capture the effect scope for what continues after an await. No wrapper offers both forms side by side (the `no-compatibility-debt` rule).

## Key files

| File                                   | Role                                                                                  |
| :------------------------------------- | :------------------------------------------------------------------------------------ |
| `pnpm-workspace.yaml`                  | the catalog entries for Vue, Nuxt, Vize and the test tools that move with the program |
| `apps/web/nuxt.config.ts`              | the Nuxt configuration where the interop switch is set                                |
| `apps/web/configuration/modules.ts`    | the module list holding the Vize module and the Vitest allowlist                      |
| `apps/web/configuration/typescript.ts` | the `.vue` content mapper the type check runs through Vize                            |
| `renovate.json`                        | the rule that moves the Vize packages as one group                                    |
| `AGENTS.md`                            | the owners table that gains a row for the components capability                       |

## Notes

- The five pages built from these changes are the four capabilities and the benchmark page. The owners table in `AGENTS.md` gains one row, pointing at the components capability, when that capability ships in the components part (its task 5.1), so the row never points at a spec that does not exist yet.
- A converted component compiles to less runtime code, and the program's other promise, a smaller baseline bundle, needs the virtual-DOM runtime to leave the bundle. That is impossible while Nuxt's root is virtual DOM, so the program claims no baseline-size gain and the bundle-size record shows what interop adds.
- Reading a Vapor tree in the browser needs the devtools build that understands it, which is a tooling fact the toolchain part records rather than a requirement.

## Sources

- The Vue core release notes for every 3.6 prerelease and the prerelease branch's changelog: the compatibility list, the opt-in forms, the event delegation change and the narrow instance APIs.
- The Vapor roadmap issue in the Vue core repository: the feature checklist, with Suspense and the test utilities unchecked.
- The Nuxt documentation on Vue development and the pull request that added Vapor support: the interop-only scope and the six known limitations.
- The Vuetify 0 guide on Vapor integration: the interop plugin, the boundary rule and the measured cost.
- The test utilities' open pull request on experimental Vapor mounting: the supported and unsupported wrapper methods.
- The plugin-vue pull request adding a forced Vapor option: the option that the marker decision sets aside, since the repo compiles with Vize.
- The Vize guide on Vapor and its lint rule list: the marker, the experimental status and the four Vapor rules.
