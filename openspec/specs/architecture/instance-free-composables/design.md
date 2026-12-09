# Instance-free composables

A composable never reads the component instance. A hook registers in the setup frame, what continues after an await tears down through a captured effect scope, and a parent's attributes are read through the attributes API. Every one of these works the same in a component compiled for the virtual DOM and in one compiled without it, which has no instance object and answers the instance getter with null on purpose.

## How it works

The app's composables once captured the instance to hand it to a hook as its target, because a hook registered behind an await has no active frame. The instance served that one purpose, so the replacement is two things that exist in both modes: the effect scope, which already carries teardown, and a flag that a hook registered in the frame sets.

```mermaid
sequenceDiagram
  participant S as Setup frame
  participant C as Context
  participant U as Subscription
  S->>C: capture scope, register mount hook
  S->>S: await session
  S->>U: establish with context
  U->>C: read mounted flag
  alt owner already mounted
    U->>U: start at once
  else owner not mounted yet
    C-->>U: flag turns true on mount
    U->>U: start once
  end
  S-->>U: scope stops, cleanup runs
```

`useIsMounted` registers the mount hook in the frame and returns a read-only flag that only ever turns true. `getOnlineSubscribableContext` pairs that flag with the scope captured in the same frame and hands both to a subscription established later. `useOnlineSubscribable` starts from a synchronous immediate watch on the flag, so it starts at once when the owner had already mounted and on mount otherwise, and it makes its listeners and its watch inside the scope, so stopping the scope removes them. Called directly in the setup frame with no context, it builds its own in that frame.

`useReadData` and `useUserSubscribables` follow one rule: capture the scope before the first await, register what must act on mount through the flag, and run the work that comes after the await inside the scope. A watch made there stops with its owner, so none carries a manual stop or an unmount hook. The call page's composable tears its call down the same way, through the scope the context carries.

`useInitializeGameObjectEvents`, the one composable in a published package that read the instance, reads the parent's attributes through the attributes API, so the listeners a game object wires are the ones its parent passed.

A selector ban refuses the instance getter in every Vue package, with the message naming these replacements, so the rule is a lint error and not a convention.

## Key files

| File                                                                             | Role                                                                               |
| :------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `apps/web/app/composables/shared/useIsMounted.ts`                                | the flag a hook registered in the setup frame sets                                 |
| `apps/web/app/services/shared/getOnlineSubscribableContext.ts`                   | pairs the flag with the captured scope                                             |
| `apps/web/app/models/shared/OnlineSubscribableContext.ts`                        | the context's shape, a flag and a scope with no instance                           |
| `apps/web/app/composables/shared/useOnlineSubscribable.ts`                       | starts from the flag and stops with the scope                                      |
| `apps/web/app/composables/useReadData.ts`                                        | registers its mount read through the flag and watches the session inside the scope |
| `apps/web/app/composables/message/subscribables/useUserSubscribables.ts`         | releases its room listener through the captured scope                              |
| `apps/web/app/composables/message/room/call/useCallIdSubscribables.ts`           | tears the call down through the scope the context carries                          |
| `packages/vue-phaserjs/src/composables/useInitializeGameObjectEvents.ts`         | reads the parent's attributes through the attributes API                           |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedInstanceSyntaxes.ts` | the ban on the instance getter                                                     |

## Notes

- VueUse's own mounted flag registers its hook only when an instance exists, so in a component without one it stays false for good. That is why the app keeps `useIsMounted` and does not reach for it.
- The change shipped on the current Vue line and needs nothing from the Vapor release: it is the first phase of the [Vapor program](../../../deferred/architecture/vapor-mode-program/design.md), valid on its own merits.
