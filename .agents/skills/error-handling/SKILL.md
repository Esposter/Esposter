---
name: error-handling
description: Apply when handling errors or logging in components, composables, stores, server routes, tRPC routers, or queue consumer handlers. Esposter's error handling — neverthrow Results, how each is chained and terminated, where a failure is logged or shown, and how errors are thrown and guarded on the server.
---

# Error Handling Conventions

**neverthrow** for explicit error handling. No silent swallows — every error is propagated, logged, or shown to the user.

## Settled — do not re-propose

- **A rule for an unterminated `Result`** — needs the value's type, and no type-aware rule of our own runs (the `oxlint` skill, "No type-aware rule of our own runs"); `pnpm ai:sweep:unterminated-results` reads the code after the bracket instead, so it stays a scan a sitting runs.
- **A rule for a fire-and-forget body that does not terminate** — whether the body has anything to terminate is a question about what it calls: a body whose whole work is an `executeMutation` with an `onError` is already done.
- **Reaching a template's inline alert from `error-alert/no-raw-error-alert`** — oxlint hands a JS plugin no Vue template.
- **Banning `console.warn` outright** — a notice with its own sentence is allowed; the handler slot is the swallow, and that half is the selector.
- **A base error class writing `this.name = new.target.name`** — the minifier mangles class names (`references/error-classes.md`).

## Deep dives

- `references/result-chains.md` — when shaping one chain: a fallback value, an alert, a mid-chain side effect, an `instanceof` branch on the error, or an abort/cancel.
- `references/alerting.md` — when wiring the error path of a tRPC call, or a background read that must not alert.
- `references/finalizers.md` — when a chain has to release something whichever way it resolves: `withFinalizer` or `withFinalizerAsync`, and when neither is the shape.
- `references/server-guards.md` — when a tRPC router or server route guards a nullable DB result, or attaches a `cause` to a `TRPCError`.
- `references/rollback-compensated-effects.md` — when a function has a fire-and-forget tail and a failure path a caller rolls back through.
- `references/ban-exceptions.md` — when a callback must become a rejection, a throw is being kept synchronous for a test, or a `.then`/`.catch`/`.finally` looks unavoidable.
- `references/queue-consumers.md` — when writing or changing a queue consumer's job handler, its dead-letter replay, or a handler that enumerates its own work from a query.
- `references/throwing.md` — when a code path throws, or a mock stubs a vendor method it never serves.
- `references/json-parsing.md` — when parsing JSON: user input, a stored blob, or a round trip carrying dates.
- `references/error-classes.md` — when writing or deduplicating an error class.
- `references/wrapping.md` — when deciding whether a step gets a `Result`, or whether a chain is terminated.
- `references/logging-sinks.md` — when writing an err handler or a notice: the sink per runtime, and where `console.warn` stays.
- `references/no-shared-import.md` — when handling a rejection in code that cannot import `@esposter/shared`.
- `references/unawaited-callbacks.md` — when writing a tick, a timer, a fire-and-forget hook or a gating promise executor.

## try / catch and .then are banned

`try` in any form and `.then`/`.catch`/`.finally` are `no-restricted-syntax` errors — `getResult`/`getResultAsync` and a chain, `withFinalizer`/`withFinalizerAsync` for cleanup; the two disable shapes and `Promise.try` are `references/ban-exceptions.md`.

## Throwing — never `new Error`

- **Never `new Error(...)`** — throw `InvalidOperationError(operation, name, message)` (`error-handling/no-bare-error`); the exceptions are `references/throwing.md`.
- **JSON is parsed by a schema or by `jsonDateParse`**, never a bare `JSON.parse` with a cast — which one a path takes is `references/json-parsing.md`.

## Core Utility

```ts
import { getResult, getResultAsync, noop, withFinalizer, withFinalizerAsync } from "@esposter/shared";
// getResult: sync fn → Result<T, Error>
// getResultAsync: async fn → ResultAsync<T, Error>
// noop: () => {} — the ok-handler in .match(noop, errorHandler)
// withFinalizer: sync fn + sync finalizer (e.g. restoring globals)
// withFinalizerAsync: async/sync fn + async/sync finalizer — for all async operations
```

- Always use `getResult(() => expr)` / `getResultAsync(() => asyncExpr)` — neverthrow's `fromThrowable`/`fromPromise` called directly is a `no-restricted-properties`/`no-restricted-imports` error (`oxlint/restrictedProperties.ts`, `oxlint/importRestrictions.ts`), disabled only where `@esposter/shared` cannot be imported (`references/no-shared-import.md`).
- **Wrap only what can actually fail** — a pure step is called bare (`references/wrapping.md`).
- **A fallback that becomes `undefined`, `false` or an empty list names its failure** — log it, or comment beside it why the failure is the expected answer (`references/logging-sinks.md`); `error-handling/no-uncommented-fallback`.
- **Never leave a `Result` unterminated** — `.match` or `.unwrapOr`; no lint rule can see it, so it is a review catch and `pnpm ai:sweep:unterminated-results` a scan (`references/wrapping.md`).
- **`._unsafeUnwrap()` and `._unsafeUnwrapErr()` are banned, tests included** (`no-underscore-dangle`, which allows only Zod's `_def`). A test asserts the error with `.match(noop, (error) => error)`, and a step that must succeed, or a value it reads, takes `.match(onOk, (error) => { throw error; })`, so a failure surfaces as the error itself.
- `.isOk()` / `.isErr()` are banned (`no-restricted-properties`) — branch with `.match(...)` instead so both branches are handled in one place. To rethrow/cleanup on failure, `throw` inside the err handler (works in sync and async handlers alike); to fall back, `.unwrapOr(fallback)`.
- **Never a silent swallow, and never `console.warn` as an err handler** — `.orTee(console.error)`, and `console.error` in a queue consumer's handler (`references/logging-sinks.md`).
- **`.match(noop, noop)` is a silent swallow** — a best-effort err handler names what was lost (`no-restricted-syntax`, `references/logging-sinks.md`).
- Never `void` a ResultAsync — always `await` (ResultAsync never rejects, so awaiting is safe).
- **Code that cannot import `@esposter/shared`** — a package a stranger installs alone, a config loaded before any package builds — handles a rejection without it (`references/no-shared-import.md`).
- Never end a fire-and-forget chain with `.orTee(handler)` alone — use `.match(noop, handler)`. Only the async form is caught: a `ResultAsync` is a thenable, so a bare one trips `typescript/no-floating-promises`, while a sync `getResult(...).orTee(...)` statement trips nothing and is a review catch.
- No-op ok handler: always `noop` — an inline `() => {}`, or a `() => undefined` whose match value is discarded, is a `no-restricted-syntax` error. Assigned, `() => undefined` is the value the ok arm produces and stays.
- **A callback nothing awaits terminates its own `Result` inside its own body**, and a promise executor's err handler also resolves its gate (`references/unawaited-callbacks.md`).

## Who alerts a tRPC rejection — `references/alerting.md`

`errorLink` alerts some rejection codes itself, so a caller that alerts them again stacks two identical toasts on one failure.

## Finalizers — `references/finalizers.md`

`withFinalizer` and `withFinalizerAsync` run cleanup either way and then unwrap, so no terminal consumer is needed. No `await` sits between a resource's opening and its finalizer (`error-handling/no-unfinalized-resource`).

## tRPC Backend Guards

Routers never repeat a null check: `requireEntity` and `requireMutation` from `server/trpc/guards/`, and a rejection asserted with the same family's error constructors (`references/server-guards.md`).

## Client Reads/Writes — Don't Hand-Roll the Chain

`useQuery` / `useMutation` already carry this chain for client reads/writes — see the `trpc` skill (`references/client-calls.md`) before writing your own around a `$trpc` call.
