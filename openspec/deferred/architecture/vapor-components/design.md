# Vapor Components

Convert the components the repo owns to Vapor in the order a measurement picks, and make the result permanent with a lint rule. Built on [the instance-free composables](../../../specs/architecture/instance-free-composables/design.md) and [the instance-free component tests](../../../specs/architecture/instance-free-component-tests/design.md).

## Why deferred

It converts components, which needs the toolchain part's release, interop and probe results first, and its benchmark decides whether any conversion pays. The [program](../vapor-mode-program/design.md) holds the trigger, and this part revives after the toolchain part ships.

## What works today against what the change adds

Today every component is virtual DOM, and the repo's own `Ui*` layer holds a few dozen wrappers, each taking its behaviour from one Vuetify 0 primitive and used inside nearly every feature component and inside the row of every list. The app and the published packages hold over a thousand components between them. The change adds the mode marker on each, a ledger that tracks it, and a measured boundary between the modes.

## How it works

A Vapor parent can hold a virtual-DOM child and the reverse, and each crossing costs. The cost is paid per crossing, so it multiplies in a loop and stays flat above one.

```mermaid
flowchart TD
  A["Benchmark a list row"] --> B{"Which form is cheapest?"}
  B -->|"virtual DOM baseline"| C["Region converts only if interop is at or below it"]
  B -->|"Vapor row, Ui wrappers inline"| D["Interop in the loop"]
  B -->|"Vapor row, covered wrappers rebuilt on composables"| E["No crossing in the loop"]
  D -->|"above baseline"| E
  C --> F["Convert regions, boundary at their edges"]
  E --> F
  E -->|"above baseline"| G["Stop, write the deferred page"]
```

The benchmark runs a list region of many rows, each holding the `Ui*` components a real row holds, in three forms: all virtual DOM, a Vapor row over the existing wrappers, and a Vapor row over wrappers rebuilt on Vuetify 0's composables where one ships the behaviour. It measures mount time and retained heap, and it lives as a benchmark page under the `bench` skill, with its outcome stated in prose. The three outcomes are decided in the [program](../vapor-mode-program/design.md): interop at or below baseline converts regions over the wrappers as they are, interop above it rebuilds the wrappers a composable covers first and reruns, and a second failure stops the program. A wrapper whose behaviour only the compound component carries is not rebuilt, since [writing the behaviour ourselves](../../../specs/architecture/ui-library/design.md) is rejected there: it stays virtual DOM, which keeps one crossing per use and not per loop where the region's row does not hold it.

A region is a page or feature folder with its subtree. The boundary sits at a region's edge, where the page meets the virtual-DOM layout and the router, never inside a row. Suspense and the renderer-bound scene components stay on the virtual-DOM side of the edge, and the scene components stop being renderer-bound only once the [scene components change](../../../changes/architecture-scene-components/design.md) removes TresJS.

Four classes of component exist, and the ledger names each unit's class.

| Class          | Rule                                                                                                                                                                                            |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Convert        | carries the marker                                                                                                                                                                              |
| VNode-built    | a render call builds its children, so it stays virtual DOM by the program's exemption, with its reason in the ledger                                                                            |
| Renderer-bound | stays virtual DOM, its directive names the custom renderer, until the [scene components change](../../../changes/architecture-scene-components/design.md) removes TresJS from the Genshin scene |
| No DOM         | stays virtual DOM, its directive names that it renders none                                                                                                                                     |

A parent that reads a child's element through a template ref gets nothing by default in Vapor, so the child exposes its root element and the parent treats a missing element as absent, which is the pattern Vuetify 0's guide gives and the one Vue's element helpers need.

The marker rule turns on last, as Vize's own rule rejecting a file with no marker, with the exemption directive carrying the reason through the repo's lint-directive rules. A rule enabled before the ledger is empty would fail the tree and become a list of exceptions.

## Decisions

- **Conversion is by region, with the boundary at its edge.** Rejected: converting leaf-up, which puts a crossing at every leaf and is exactly the in-a-loop cost the benchmark measures.
- **No ".delegate" modifier until a profile asks.** Vapor attaches listeners directly by default, which matches the virtual DOM, and delegation is an optimization for a hot list. Rejected: delegating everywhere, which brings back the stop-propagation difference the release notes removed from the default.
- **The Phaser components, and the Tres components until the scene components change removes TresJS, are exempt by directive, not by folder.** A folder rule would also exempt the next DOM component someone adds there. Rejected: an ignore list in the lint configuration, since a directive travels with the file and carries its reason.
- **Published packages convert after the app.** Their peer range already follows the catalog, so their consumers already need the Vue line. Each package README gains a line that a virtual-DOM app installs the interop plugin.
- **A parent's reads of a converted child's props wait for a measured need.** A Vapor child's props cannot be read through the test utilities, so a few dozen test files that check what a parent passes down break when their child converts. The count of those files is taken from the ledger, and a child converts over such a file only when its measured cost is worth the rewrite. Rejected: rewriting every such file ahead of the conversion, which spends churn on reads the app may never need to change.
- **Suspense stays virtual DOM.** Vue supports Vapor components inside a virtual-DOM Suspense and not a Vapor one, so the components that use it, and the page above them, keep their mode. Rejected: waiting to convert their regions until a Vapor Suspense exists, which holds the rest of each region back.

## Key files

| File                                                             | Role                                                                                                                  |
| :--------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- |
| `apps/web/app/components/Ui/Dialog.vue`                          | the wrapper over a Vuetify 0 component whose boundary the benchmark measures                                          |
| `apps/web/app/components/Ui/PopoverField.vue`                    | a wrapper that reads the attributes API and must keep doing so under Vapor                                            |
| `apps/web/app/components/Message/Model/Message/Emoji/Picker.vue` | a component that disables attribute inheritance, whose Vapor ownership rule is checked in its region                  |
| `apps/web/app/pages/view/[type]/[id].vue`                        | a page with a Suspense, the boundary's edge in its region                                                             |
| `packages/tresjs-nuxt/src/runtime/TresCanvas.client.ts`          | the client entry of the custom renderer, the first renderer-bound boundary, which the scene components change removes |
| `vite/vueOptions.ts`                                             | the component formatter's options, which must keep a marker on a component                                            |
| `apps/web/app/components/PageBuilder/Editor.vue`                 | the registry of render calls that feeds the editor shell, a VNode-bound unit                                          |

## Notes

- A converted region's tests are the mode-independent forms the harness part leaves, so a region converts with its tests unchanged. A test that goes red on conversion is a Vapor finding and is recorded in the ledger, not patched around.
- Vue's developer tools show a Vapor tree only through a build that understands it, so a conversion's driven-browser check reads behaviour from the page, and not from a component tree.
