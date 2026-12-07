# Vapor Toolchain

Take the Vue 3.6 release line in the virtual DOM first, prove every Vize job accepts a Vapor component, then switch Nuxt's interop on with nothing converted. Phase two of [the program](../vapor-mode-program/design.md), after the pre-prep parts.

## Why deferred

It takes the Vue 3.6 line, a Vize probe, the Nuxt interop switch and a lint rule, each of which needs a release the catalog does not hold. The [program](../vapor-mode-program/design.md) holds the trigger: it revives when Vue 3.6 is stable and the catalog takes it, and this part is the first one back. Its text names the release-candidate line, and it reads as the stable 3.6 line when it returns.

## What works today against what the change adds

Today the catalog's Vue entry is on the 3.5 line, the Nuxt build installed in the repo carries Vapor-aware runtime components, whether it accepts the switch is the first thing task 3.1 shows, and no component is marked. The change adds the 3.6 line, the interop switch, one lint rule, and a recorded answer for each of the five jobs Vize does here.

## How it works

The five jobs are probed in the order a component meets them, and the first failure stops the part, since a later job's result on a component the earlier one cannot compile means nothing.

```mermaid
flowchart TD
  A["Catalog moves to 3.6"] --> B["Touched suites green in virtual DOM"]
  B --> C["Probe component"]
  C --> D{"Vize compile"}
  D -->|"app build and Vitest"| P{"Package build and declarations"}
  D -->|"fails"| X["File upstream issue, hold part"]
  P -->|"unplugin build"| E{"Type check"}
  P -->|"fails"| X
  E -->|"tsrs content mapper"| F{"Format and lint"}
  E -->|"fails"| X
  F -->|"passes"| G["Interop switch on, browser run"]
  F -->|"fails"| X
```

The probe component is a throwaway, never committed: a marked component with typed props, emits, a slot and a template ref, rendered inside a virtual-DOM parent through the interop plugin. Its results go into the matrix below, one row per job, when the part ships. The same component is also mounted by one test through the test utilities and through Nuxt's mount, once with the Vapor compile off and once on, which proves the mode-independent form the [instance-free component tests](../../../specs/architecture/instance-free-component-tests/design.md) leave behind.

| Job             | What is read                                                              |
| :-------------- | :------------------------------------------------------------------------ |
| App build       | the Nuxt module compiles the marked component to Vapor output             |
| Vitest          | the same compile under the test runner, in the node and Nuxt environments |
| Package build   | the unplugin compile and the declarations a published package writes      |
| Type check      | the content mapper turns the marked component into types `tsrs` accepts   |
| Format and lint | the formatter keeps the marker, and the linter reads the template         |

A probe that fails is one of three things, decided by reading the failure and not in advance: a defect to file upstream, which the user files by hand and which holds the part through `x-waiting`, a repo configuration gap that becomes a task here, or a documented limitation that moves into the components design.

## Decisions

- **The reactivity rewrite ships alone, first.** Rejected: bundling it with the interop switch. A red suite after the bump is then known to come from the rewrite, and Nuxt's own notes name one detached-scope route regression under it that the first task checks by name.
- **Only rules with no violations are enabled here.** The unsupported-event rule fires on nothing in the tree, so it enables now. Rejected: enabling the marker rule at the same time, since it fails every component before any converts.
- **No Vitest module is added for Vapor.** The Vitest module list already holds the Vize module, and the interop is installed by the Nuxt configuration. Adding a module for it is a second place to state the same switch.

## Key files

| File                                             | Role                                                                                  |
| :----------------------------------------------- | :------------------------------------------------------------------------------------ |
| `pnpm-workspace.yaml`                            | the Vue catalog entry that moves, and the peer rules that must keep accepting it      |
| `apps/web/configuration/experimental.ts`         | where the Nuxt switch sits beside the app's other experimental options                |
| `apps/web/nuxt.config.ts`                        | the configuration that assembles the options                                          |
| `apps/web/configuration/modules.ts`              | the Vitest allowlist the interop must work under on Windows                           |
| `apps/web/configuration/typescript.ts`           | the content mapper the probe's type check runs through                                |
| `renovate.json`                                  | the group rule holding the Vize packages to one version                               |
| `apps/web/scripts/hydration/observeHydration.ts` | the dev script that reads the Nuxt app and must keep working under the new reactivity |

## Notes

- Vue's stable line keeps shipping patch releases, and a catalog range on the 3.6 line stops receiving them. That is the accepted cost of taking the release candidate, and it ends when the stable release lands and Renovate moves the entry.
- Nuxt warns and disables the switch when Vue is older than the Vapor line, so a catalog that regresses silently turns the interop off. The first scenario's test fails in that case, which is why it renders a real marked component and does not read a configuration value.
