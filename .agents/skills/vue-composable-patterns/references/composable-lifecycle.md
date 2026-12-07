# Async composable bodies and subscribables

Read when a composable `await`s before registering hooks or watchers, or when wiring a feature's live-event handlers. Teardown is `references/resource-cleanup.md`, and watches in `setup()` with `watchImmediate` as the SSR concern are `references/browser-observation.md`.

## Capture the scope before `await`

`<script setup>` top-level `await` is compiled with `withAsyncContext`, so pages/components may freely register hooks and watchers after an `await`. **Composable bodies get no such treatment** — after the first `await` inside an async composable there is no setup frame: lifecycle hooks warn ("no active component instance") and watchers are no longer bound to the component scope. The fix is never the instance (a component compiled without a virtual DOM has none); it is the scope and a flag, as `references/resource-cleanup.md` ("Own teardown through the scope") lays out.

Pattern:

```ts
export const useFoo = async () => {
  // Both are captured before the await: the flag is set on mount, and the scope owns what is made after the await
  const isMounted = useIsMounted();
  const scope = getCurrentScope();
  const { data: session } = await useAuthSession();

  scope?.run(() => {
    const { trigger } = watchTriggerable(session, () => {
      /* ... */
    });

    // Registered inside the scope, so it stops with its owner and needs no unmount hook
    watch(isMounted, (mounted) => {
      if (mounted) trigger();
    });
  });
};
```

- Register `useIsMounted()` and capture `getCurrentScope()` into `const`s **before** the first `await`. Never pass an instance to a hook: `getCurrentInstance` is banned by lint.
- **Every injecting composable goes before the first `await` too** — a store, `useRouter`, anything built on `inject`. After it there is no instance to inject from, and the injection throws or silently reads nothing the first time the component renders, which no typecheck sees. Order the body: injections, then the `await`, then what reads the awaited value (`useAccountCommands`).
- Watchers created after an `await` go inside `scope.run(...)`, so their owner stops them; no `stop` handle and no unmount hook is needed.
- Subscribable composables use `getOnlineSubscribableContext()` (the `esbabbler` skill, `references/client-state.md`), which packages this capture.

## Subscribable composables (`use*Subscribables`) and event composables (`use*Events`)

Composables that register a feature's live-event handlers are named `use{Feature}Subscribables` and live in `composables/<domain>/subscribables/`. They are self-registering (no return value) and called from the aggregating `useSubscribables()`.

A room's or a person's live events are not tRPC subscriptions: they arrive as frames on a socket the connection store holds, and a feature's handlers are registered with `onRoomEvent` or `onUserEvent` in a `use{Feature}Events` composable (`composables/<domain>/events/`). Each registration is disposed with its scope, `onScopeDispose(onRoomEvent(...))`, and the socket itself is opened by a source through `useOnlineSubscribable`.

```ts
// composables/<domain>/subscribables/useFooSubscribables.ts
export const useFooSubscribables = () => {
  // calls useOnlineSubscribable, registers its typed-event handlers on useConnectionStore; no return value
};

// composables/<domain>/subscribables/useSubscribables.ts
export const useSubscribables = async () => {
  useFooSubscribables();
  // The ones that await internally (a session read) go last and together.
  // Every synchronous registration happens before the first await.
  // Otherwise its hooks and watchers are created without an instance.
  await Promise.all([useBarSubscribables(), useBazSubscribables()]);
};
```

- Name pattern: `use{Feature}Subscribables` — not `...Channel`, not `...Watcher`.
- No return value — self-registering side effects.
- Always call `useOnlineSubscribable` (not a raw `watch`) so the socket reopens after going offline.
