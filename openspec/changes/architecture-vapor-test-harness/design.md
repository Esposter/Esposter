# Vapor Test Harness

Make the component tests mode-independent by moving them off the instance, before any component converts. Built on [the toolchain part](../architecture-vapor-toolchain/design.md).

## What works today against what the change adds

Today most component tests mount through Nuxt's wrapper over the test utilities. They drive a composite child by emitting from its instance, read props and events off wrappers, and in a handful of places read exposed state through the instance proxy. All of it works in the virtual DOM, and none of it has a Vapor form: the work-in-progress Vapor mount in the test utilities throws on the props, emit and wrapper-level value methods, lets a component be found only by its exact definition, and supports neither shallow mounting nor stubs.

The change adds a probe that proves the shared test form, a sweep that rewrites the tests into it, and a ban that keeps them there.

## How it works

Every instance read has a replacement that exists in both modes, and the sweep picks it by what the test is really checking.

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

A test that fakes a child's event, such as emitting a model update from a select's instance, tests that the parent listens, and not that the select can be used. Replacing it with a click on the select's real option checks both, and it is the form the test utilities support for Vapor. A test that asserts an event with the emitted-events reader moves to a spy handler, which needs no developer-tools hook, and which the work-in-progress Vapor mount otherwise requires.

The sweep is a ledger in the agent tree with one unit per component folder, drained in its own commits, per the `sweeps` skill. The ban is enabled in the same change as the last unit, as a selector ban in the oxlint configuration, because a ban with violations still in the tree becomes an exceptions list.

## Decisions

- **Rewrite the tests before converting the components.** A test rewritten under the virtual DOM stays green, so a later red is a Vapor red. Rejected: rewriting each test as its component converts, which makes every conversion two changes and hides which one broke.
- **Take the test utilities' Vapor mount when it ships, and write none.** Nothing here wraps the experimental option or stubs the missing methods. Until it ships, a Vapor component mounts through the interop plugin inside a virtual-DOM wrapper, and the DOM is what a test reads. Rejected: a home-made mount for Vapor roots, which is infrastructure around a tool that is about to ship the real one.
- **The ban names the replacement.** Its message says to drive or read the DOM or to spy on a handler prop, since a ban that only says no is the one a sweep re-litigates.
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
- The ledger's units are component folders and not files, so a folder's ban-clean state is one fact.
