# Instance-free component tests

A test observes what the user sees or what a parent can access. A wrapper can read private setup state even after the component stops exposing it. A parent ref catches that regression.

## How it works

Every read of the instance proxy has a replacement that exists in both modes, picked by what the test is checking.

```mermaid
flowchart TD
  A["Test reads an instance"] --> B{"What is it checking?"}
  B -->|"a user action on a child"| C["Drive the child's own element"]
  B -->|"what the component shows"| D["Read the rendered DOM"]
  B -->|"the next tick"| E["Await the nextTick import"]
  B -->|"a composable's result"| F["Read what mountComposable returns"]
  B -->|"exposed API"| G["Read a parent ref"]
  C --> H["Passes in both modes"]
  D --> H
  E --> H
  F --> H
  G --> H
```

A test that emits a model update from a select's instance only proves the parent listens, and not that the select can be used. Choosing the option from the select's own list checks both. The moves a test makes on a form are shared helpers:

- `setFieldValue` finds a text field by the label that names it and types into it, `chooseOption` opens the select inside a scope and clicks the option carrying a value, `chooseFile` fills the file input the way the browser would, and `submitForm` submits through the form's own submit event.
- A file field refuses a file its accept list rejects before it speaks, so a picked file carries a type the field takes.
- `mountComposable` composes a composable inside a mounted component, for the ones that bind to a surface's lifetime, and returns what the composable returned with its refs unwrapped, so a test reads the result and not a component's instance.

For a public method or value, render the component with a typed shallow ref in its parent. The text field test compares the element exposed to the parent with the actual input. Removing `defineExpose` must break that test.

## Decisions

- **Ban wrapper instance reads and child lookups.** In Vue test files the selector checks `.vm` and calls to `findComponent`, `findAllComponents` and `getComponent`. Child lookups depend on the VNode tree, which a Vapor child does not supply. Root wrapper methods such as `setProps` and `emitted` remain available. Banning the instance proxy and nothing wider was rejected: it left child lookups to the test utilities' future Vapor support, to spare a rewrite that support might make unnecessary, but a lookup reads the wiring between components where the child's own element also proves the control works.
- **Tests were rewritten before any component converts.** A test rewritten under the virtual DOM stays green, so a later red is a Vapor red. Rewriting each test as its component converts was rejected: it makes every conversion two changes and hides which one broke.
- **No ledger, and the ban's lint output was the work list.** A read of the instance proxy is decidable by a selector, so a ledger beside it would be a second copy that drifts as the list drains. The ban was written first and held uncommitted, its violations were collected whole, and it landed with the last rewritten file, as the lint rollout rule asks.
- **No home-made Vapor mount.** Nothing here wraps the experimental mount option or stubs the missing methods. The test utilities' mount is taken when it ships.
- **The ban names its replacements in its message**, since a ban that only says no is the one a sweep re-litigates.

## Key files

| File                                                                                    | Role                                                                              |
| :-------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedWrapperInstanceSyntaxes.ts` | the bans on wrapper instance reads and child lookups                              |
| `apps/web/app/components/Ui/setFieldValue.test.ts`                                      | the field move, with `chooseOption`, `chooseFile` and `submitForm` beside it      |
| `apps/web/app/composables/shared/mountComposable.test.ts`                               | composes a composable in a mounted component and returns its result               |
| `apps/web/app/components/PageBuilder/ContentPanel.test.ts`                              | the heaviest user of child events, driven through the form, select and file input |

## Notes

The world test records the export URL at the renderer module boundary. This keeps WebGPU out of the test even when Vue bypasses the global component stub. The [Vapor migration](../../../changes/architecture-vapor-migration/design.md) tracks the rendering checks.
