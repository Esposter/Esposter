# Instance-Free Composables

Remove every read of the component instance from composables and their tests, so each behaves the same in a virtual-DOM component and a Vapor one. Phase one of [the program](../architecture-vapor-mode-program/design.md), valid on the current Vue line and gated on nothing.

## What works today against what the change adds

Today `getOnlineSubscribableContext` captures the instance and the scope together, `useOnlineSubscribable` uses the scope for teardown and the instance as the target of its mount hook, and the call page's composable reads the instance back out of the context to target an unmount hook. `useReadData` and `useUserSubscribables` capture the instance before an await and pass it as the target of `onUnmounted` and `onMounted` after it. `useInitializeGameObjectEvents` reads the parent's attributes off the instance.

The instance serves one purpose in all three data composables: a lifecycle hook registered after an await has no active instance, so it is handed one. Vapor offers no instance to hand. The change replaces that purpose with two things that exist in both modes: the effect scope, which already carries teardown, and a hook registered while the setup frame is still active.

## How it works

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

The context is created while the setup frame is still active, which is the only moment a hook can be registered in both modes. It holds the scope and a read-only mounted flag that its own mount hook sets. A subscription established later reads the flag: already mounted starts it at once, otherwise it starts when the flag turns. A subscription established directly in the frame, with no context, registers its own mount hook, which is the case the instance argument never mattered for.

`useReadData` and `useUserSubscribables` follow one rule: a hook registers before the first await and branches inside, and anything that must outlive the await tears down through a captured scope with the scope's own dispose hook. The signed-out reader moves its mount hook above the session read, where it runs only if the session resolved with no user.

The Phaser composable reads the attributes API in its own frame. Every Phaser component still renders no DOM and stays virtual DOM, so the read is a public API of the mode they run in, and it needs nothing instance-shaped from a caller.

## Decisions

- **A mounted flag in the context, not a mount callback list.** The flag is a value a later subscription reads, and the context has no state a caller can mutate. Rejected: a list of pending starts the mount hook drains, which gives the context a second responsibility and an ordering bug when a subscription is established mid-drain.
- **The hook registers before the await.** Nuxt's own Vapor notes give the same rule for its composables, and it holds in the virtual DOM as well. Rejected: restoring an active instance after an await with a helper, which is the form that cannot exist in Vapor.
- **Wait for a stable narrow API, take none now.** Vue added a few narrow instance-information APIs for what a component library reads, and the pinned release may carry them. None is needed for these three composables, so none is used, and one is adopted only where it removes a capture.
- **The context's instance field is deleted outright.** The repo is clean-slate with no compatibility aliases, so the model changes in one commit with its callers.

## Key files

| File                                                                     | Role                                                                                                                                         |
| :----------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/app/composables/shared/getOnlineSubscribableContext.ts`        | builds the context in the setup frame, now with the scope and the mounted flag                                                               |
| `apps/web/app/composables/shared/useIsMounted.ts`                        | the flag a hook registered in the setup frame sets, shared by the context and `useReadData`                                                  |
| `apps/web/app/models/shared/OnlineSubscribableContext.ts`                | the context's shape, the instance field removed                                                                                              |
| `apps/web/app/composables/shared/useOnlineSubscribable.ts`               | starts the subscription from the flag and stops it with the scope                                                                            |
| `apps/web/app/composables/shared/useOnlineSubscribable.test.ts`          | the suite that built a subscription from an instance                                                                                         |
| `apps/web/app/composables/message/room/call/useCallIdSubscribables.ts`   | the one caller that used the context's instance as the target of an unmount hook, and tears its call down through the captured scope instead |
| `apps/web/app/composables/useReadData.ts`                                | registers its mount hook before the session await                                                                                            |
| `apps/web/app/composables/message/subscribables/useUserSubscribables.ts` | tears its room listener down through the captured scope                                                                                      |
| `packages/vue-phaserjs/src/composables/useInitializeGameObjectEvents.ts` | reads the parent's attributes through the attributes API                                                                                     |

## Notes

- The Phaser read leaves one question open that changes nothing here: whether the attributes API works inside a composable under Vapor. The components stay virtual DOM, so the answer only matters if they convert later.
