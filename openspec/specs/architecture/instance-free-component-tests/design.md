# Instance-free component tests

A component test drives a component the way a person does and reads what it renders. It never reads the mounted instance through the wrapper's instance proxy, which a component compiled without a virtual DOM does not have, so the same test passes against either compilation of a component. A lint ban holds the rule, and shared helpers make each replacement one line.

## How it works

Every read of the instance proxy has a replacement that exists in both modes, picked by what the test is checking.

```mermaid
flowchart TD
  A["Test reads an instance"] --> B{"What is it checking?"}
  B -->|"a user action on a child"| C["Drive the child's own element"]
  B -->|"what the component shows"| D["Read the rendered DOM"]
  B -->|"the next tick"| E["Await the nextTick import"]
  B -->|"a composable's result"| F["Read what mountComposable returns"]
  B -->|"state exposed on purpose, or unreachable"| G["Read it under a directive that names why"]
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

A read the DOM cannot reach stays, under a disable directive whose reason opens with its kind. An `exception` directive is for a binding a component exposes on purpose and the test is about, and a `runtime` directive is for what the test environment cannot supply, such as the canvas frame's document under happy-dom. A file with several such reads takes one file-level directive, which the comments rule asks for.

## Decisions

- **The ban is the instance proxy and nothing wider.** Reading a component's props, setting them and reading its emitted events are not banned, since whether they work on a component compiled without a virtual DOM is the test utilities' own Vapor support to decide, and that has not shipped. Banning what may still work would force a rewrite that support could make unnecessary.
- **Tests were rewritten before any component converts.** A test rewritten under the virtual DOM stays green, so a later red is a Vapor red. Rewriting each test as its component converts was rejected: it makes every conversion two changes and hides which one broke.
- **No ledger, and the ban's lint output was the work list.** A read of the instance proxy is decidable by a selector, so a ledger beside it would be a second copy that drifts as the list drains. The ban was written first and held uncommitted, its violations were collected whole, and it landed with the last rewritten file, as the lint rollout rule asks.
- **No home-made Vapor mount.** Nothing here wraps the experimental mount option or stubs the missing methods. The test utilities' mount is taken when it ships.
- **The ban names its replacements in its message**, since a ban that only says no is the one a sweep re-litigates.

## Key files

| File                                                                                    | Role                                                                              |
| :-------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedWrapperInstanceSyntaxes.ts` | the ban on the wrapper's instance proxy in component tests                        |
| `apps/web/app/components/Ui/driveFields.test.ts`                                        | the field, select, file and form moves                                            |
| `apps/web/app/composables/shared/mountComposable.test.ts`                               | composes a composable in a mounted component and returns its result               |
| `apps/web/app/components/PageBuilder/ContentPanel.test.ts`                              | the heaviest user of child events, driven through the form, select and file input |

## Notes

- The reads that remain are the exposed findings of the email preview, the exposed refresh of the survey responses, the exposed control of the text field, the exposed chart getter, a dashboard tile's measure report that the DOM stub cannot supply, and the canvas frame's keys, which happy-dom gives no document to raise.
- Reading a component's props, setting them and reading its emitted events through the wrapper stay as they are until the test utilities' Vapor support ships. What that support leaves unsupported is owned by the [Vapor mode program](../../../deferred/architecture/vapor-mode-program/design.md), which records that a Vapor child's props cannot be read. Reads of a child's props, which a few dozen test files make to check what a parent passes down, are the ones a converted child would break, so the [components part](../../../deferred/architecture/vapor-components/design.md) decides them from a measured need and not ahead of it.
- A couple of test files define a small component with a render function and read a slot's function. Both are test doubles and not components, so they stay virtual DOM and the ban does not reach a render function.
