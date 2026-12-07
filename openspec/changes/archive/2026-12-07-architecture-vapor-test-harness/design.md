# Vapor Test Harness

Make the component tests mode-independent by moving them off the instance proxy, before any component converts. Phase one of [the program](../architecture-vapor-mode-program/design.md), valid on the current Vue line and gated on nothing.

## What works today against what the change adds

Today most component tests mount through Nuxt's wrapper over the test utilities. Several dozen files drive a composite child by emitting from its instance proxy, a handful await the tick through it, and a few read state a component never exposed. Reading a component's props, setting them and reading its emitted events through the wrapper are far more common, and they are left alone: whether they work on a component compiled without a virtual DOM is decided by the test utilities' Vapor mount, which is an open work-in-progress change that has not shipped, so a rewrite now would be work whose need is unknown.

The change adds a rewrite that removes the instance-proxy reads and a ban that keeps them out.

## How it works

Every instance-proxy read has a replacement that exists in both modes, and the sweep picks it by what the test is really checking.

```mermaid
flowchart TD
  A["Test reads an instance"] --> B{"What is it checking?"}
  B -->|"a user action on a child"| C["Interact with the child's DOM"]
  B -->|"what the component shows"| D["Read the rendered DOM"]
  B -->|"an event reaching the parent"| E["Pass a handler prop and spy on it"]
  B -->|"exposed state"| F["Assert the effect, not the state"]
  C --> G["Passes in both modes"]
  D --> G
  E --> G
  F --> G
```

A test that fakes a child's event, such as emitting a model update from a select's instance, tests that the parent listens, and not that the select can be used. Replacing it with a click on the select's real option checks both. A test that awaits the tick through the instance imports it instead, and a test that reads state the component never exposed reads the DOM, or, where the state is a public exposed API, reads it under a lint directive that says so.

There is no sweep ledger. A ledger is worth a file only for a convention no enforcer decides, and a read of the instance proxy is decidable by a selector, so the ban's own lint output is the work list, and a ledger beside it would be a second copy that drifts as the list drains. The ban is written first and held uncommitted, its violations are collected whole, the files are rewritten largest first, and the ban lands with the last one, as the lint rollout rule asks, because a ban with violations still in the tree becomes an exceptions list.

## Decisions

- **Rewrite the tests before converting the components.** A test rewritten under the virtual DOM stays green, so a later red is a Vapor red. Rejected: rewriting each test as its component converts, which makes every conversion two changes and hides which one broke.
- **Take the test utilities' Vapor mount when it ships, and write none.** Nothing here wraps the experimental option or stubs the missing methods. Until it ships, a Vapor component mounts through the interop plugin inside a virtual-DOM wrapper, and the DOM is what a test reads. Rejected: a home-made mount for Vapor roots, which is infrastructure around a tool that is about to ship the real one.
- **The ban is the instance proxy and nothing wider.** Props, set-props and emitted-events reads are not banned, since banning what may still work would force a rewrite the test utilities could make unnecessary. The ban names the replacement in its message, since a ban that only says no is the one a sweep re-litigates.
- **Nuxt's mount is probed, not assumed.** Most tests mount through Nuxt's wrapper, which has no Vapor mention anywhere. The probe's first run tells whether it mounts a marked component through the interop plugin, and a failure there is filed upstream like any Vize result.

## Key files

| File                                                                       | Role                                                                             |
| :------------------------------------------------------------------------- | :------------------------------------------------------------------------------- |
| `apps/web/vitest.config.ts`                                                | the Vitest configuration the probe's two environments run under                  |
| `apps/web/app/components/Ui/Dialog.test.ts`                                | a representative Ui test whose interaction form the sweep keeps                  |
| `apps/web/app/components/PageBuilder/ContentPanel.test.ts`                 | the heaviest user of child emits, the sweep's first large unit                   |
| `apps/web/app/components/Resource/Survey/Creator/ChoiceListEditor.test.ts` | a test that reads the instance for its next tick                                 |
| `apps/web/app/composables/shared/useOnlineSubscribable.test.ts`            | the one test that reads the instance getter, rewritten by the instance-free part |

## Notes

- A couple of test files define a small component with a render function and read a slot's function, the form Vapor treats as unsafe to call for inspection. Both are test doubles and not components, so they stay virtual DOM and the ban does not reach a render function.
-
