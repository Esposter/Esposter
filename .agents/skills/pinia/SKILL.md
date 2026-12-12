---
name: pinia
description: Apply when writing or reviewing any Pinia store, or deciding whether logic belongs in a store.
---

# Pinia Store Conventions

## Settled — do not re-propose

- **A rule for a ref destructured off a store without `storeToRefs`** — `const { rooms } = roomStore` and `const { createRoom } = roomStore` are the same syntax, and which loses reactivity is a fact about the member's type. The lint decides the dot read a consumer makes (`scripts/src/services/oxlint/selectorBan/syntaxes/restrictedStoreSyntaxes.ts`). The destructure half is `apps/web/app/storeRefDestructure.test.ts`, a type-aware scan, because a local rule runs without types, and oxlint's `typeAware` runs only its built-in rules (`oxlint.config.ts`).
- **A rollback closure that restores the value a write replaced** — a refused write drops its entry and changes no held state, since a restore drops every arrival that landed meanwhile (the overlay design's Decisions).

## Consuming a Store

Everywhere a store is consumed, tests included (`references/consuming-a-store.md`):

- **One binding per store, named after it**, then `storeToRefs(fooStore)` and `const { method } = fooStore`, each store's lines grouped before the next (`pinia-store/require-store-binding`).
- **Never dot-access a store outside its own source** — a component, composable, service or test, in `.vue` and `.ts` under `app/` alike (`restrictedStoreSyntaxes.ts`, `no-restricted-syntax`). A store's own source declares nested stores at the setup root, reads their refs by dot, destructures their methods at the root, and never calls a method by dot (`restrictedStoreCallSyntaxes.ts`).
- **A store's id is its path under `app/store/`** (`apps/web/app/store/index.test.ts`).
- **Stores reach each other one way only — no module cycle, auto-imports included** (`import/no-cycle`, `apps/web/app/moduleCycles.test.ts`).

## Dialog UI State Lives in Per-Service Dialog Stores

Singleton-dialog targets live in a per-service dialog store beside the business store, as strings defaulting to `""` (`references/dialog-stores.md`).

## A Screen's State Is Set By The Action That Causes It

The store action that opens a dialog, a panel or a list sets the state that shows it, and a bus listener never does (`openspec/specs/architecture/store-owned-ui-state/design.md`) — a listener that is not mounted when the event is emitted leaves the state unset and nothing reports it. `selector-ban/no-restricted-syntax` refuses a `usePhaserListener` or `phaserEventEmitter.on` callback that assigns a ref in its own body, and a raw `phaserEventEmitter.emit`: an event is sent with `sendPhaserCommand`, which throws when nothing handles it, or `notifyPhaser`, which may go unheard.

## Blade-Scoped Store State — `references/blade-scoped-state.md`

A store is app-lifetime; a ref a component populates for code outside its subtree is not. **Whatever a component bridges onto a store in setup, its `onUnmounted` un-bridges** — and on a keyed route the teardown takes the id it owned and is a no-op when the store has moved on. Bridging or tearing one down: that page.

## Never Redirect Store Functions — Use Them Directly

A store function is destructured and called where it is used, never forwarded through a composable or wrapper (`pass-through-helper/no-forwarding-wrapper`); a store cannot be generic, so a generic member is a generic method (`references/no-redirects.md`).

A shape several stores share is a generic composable called in each store's setup, written once in the headless package that owns the document (`useEditSession` in `vue-block-editor-headless` holds the document, history, commit and load the editor stores repeat). The composable forwards no store function, so this rule does not touch it, and no headless package imports Pinia (`scripts/src/workspace/packages/headlessPackages.test.ts`).

## Selection State Belongs in the Store

The selected **id** is store state with `""` as nothing selected, owned by the store's own mutations (`references/selection-state.md`).

## Keyed State — `useDataMap` vs a Plain Map

`useDataMap` when there is a meaningful current id, a plain `ref(new Map())` otherwise; a factory for a class default, every field of per-key state keyed, and a non-overlay write naming its key where it is issued (`references/keyed-state-and-pagination.md`).

## Server Rows Live in the Overlay

- **A write to a server row names an entry, never a key** — `writeOptimistic` takes an entry, not a key (`references/mutation-actions.md`).
- **A refused write drops its entry and restores nothing** (`references/mutation-actions.md`).
- **A removal is a tombstone a read returns, never an absent row** (`references/mutation-actions.md`).
- **An awaited write takes no entry, and a whole-value read orders through a run scope** (`references/mutation-actions.md`).

## tRPC Mutation Placement

A store action that only wraps one `$trpc` mutate is not written — the caller runs the write itself. A write to a server row is an overlay write with no key; every other mutation takes a required `key` (`references/mutation-actions.md`).

## Live Updates Reach a Store as Typed Events

A store takes a server change another client made as a typed event, never a tRPC subscription: the feature's `use*Subscribables` composable registers a handler on `useConnectionStore` (`onRoomEvent`, `onCallEvent`, `onUserEvent`) that calls the store's `store*` method (`references/cross-surface-state.md`).

## CRUD Conventions

CRUD verbs over domain verbs, `store*` for an event-driven counterpart, update in place after a `findIndex` guard, delete by reassigning (`references/crud.md`).

## Store Action Inputs

An action takes the tRPC input object whole, and only the minimum — the entity comes back in the response (`references/action-inputs.md`).

## Reuse Existing Store Maps — Never Build Local Maps in Actions

Entities another store caches are written through that store's setter — never a transient local `Map` or a parallel map ref (`references/reuse-store-maps.md`).

## Reactive Map Mutations

Vue 3 tracks `Map` mutations (`set`, `delete`, `clear`) on a `ref(new Map(...))` — mutate in place, no clone and reassign.

## Storing Class Instances — `references/class-instances-in-state.md`

Pinia state is deep, so a class instance entering reactive state is recursively proxied — which breaks ECMAScript `#` field access and devtools traversal. Wrap it in `markRaw` at the single point it enters (`history.value.push(markRaw(command))`); read the page before reaching for `shallowRef` or downgrading `#` to `private` instead.

## Optimistic Input Clearing on Submit

Clear local form input **before** `await`-ing the store action so the field empties instantly, capturing the normalized value in a local variable first so clearing doesn't affect what is passed to the store.

## Session Auth in Stores

Never expose `sessionId` or any raw session identifier as a store state field. A setup store can't `await`, so it always takes the **synchronous** form: `const session = useSessionData()`, accessed as `session.value?.user`. Both forms and when each applies: the `vue` skill (`references/auth-session.md`).

## Deep Dives

- `references/keyed-state-and-pagination.md` — when a store keys state by an id, holds a list of entities, or paginates one.
- `references/mutation-actions.md` — when a store action writes to the server: its overlay entry, or the `key` of a `useMutation` write.
- `references/cross-surface-state.md` — when more than one mounted surface displays or mutates the same server-side singular state.
- `references/class-instances-in-state.md` — when a class or third-party instance is pushed into store state.
- `references/blade-scoped-state.md` — when a component populates a store ref for code outside its subtree, or tears one down on a keyed route.
- `references/consuming-a-store.md` — when anything takes a store in: the binding, the grouping, dot-access, store-to-store, and the module cycle.
- `references/dialog-stores.md` — when a singleton dialog needs a target, or a dialog store is created.
- `references/no-redirects.md` — when a layer is about to re-expose a store function, or a type parameter tempts keeping state in a composable.
- `references/selection-state.md` — when a component tree has a selected item.
- `references/crud.md` — when naming or writing a store's create, update, delete or `store*` method.
- `references/action-inputs.md` — when writing a store action's parameters.
- `references/reuse-store-maps.md` — when an action receives entities another store already caches.
- `references/awaiting-singleton-components.md` — when a caller has to await something a singleton component finishes.
- `references/hook-registries.md` — when a mutation must fan out to a side effect owned by another store, or a hook registry is created or fired.
- `references/store-composition.md` — when a store owns a slice of persisted state for the save, must notify an owner it should not name, takes static tables or another store's outputs as start arguments, or holds the state of one session and must rebuild it in `start`.
