# Server-Side Testing

How tRPC router tests wire up an in-memory D1 database, Miniflare's R2 and Queues bindings, and a controlled auth session so procedures can be called directly without HTTP or real cloud resources.

## Overview

```mermaid
flowchart LR
  MOCK["vi.mock, hoisted above every import<br/>auth.api.getSession"] --> BA
  MF["Miniflare — D1, R2 and Queues"] --> BA
  BA["beforeAll<br/>createMockContext()"] --> DB["Miniflare D1, core<br/>database migrated"]
  DB --> CTX[("mockContext")]
  CTX --> CALLER["createCallerFactory(router)(mockContext)<br/>procedures called directly, no HTTP"]
  CALLER --> AE["afterEach<br/>reset, restoreAllMocks"]
  AE -->|"next test"| CALLER
```

## Components

### 1. `@esposter/db-mock` — in-memory D1

`createMockDb()` in `packages/db-mock/src/services/createMockDb.ts` returns one `MockDatabase` per test file, backed by one Miniflare instance:

1. Opens a copy of the migrated core database: the first file applies the core migration folder through drizzle's D1 migrator, the same SQL production runs, into a template folder under the cache root's `tmp` folder (`TEMP_ROOT`), named by a hash of the lockfile, the migrations and the code that opens the database. Each file then copies that template into its own persistence root, where the migrator finds every migration applied. Applying the migrations once per file was most of a file's fixed cost, since each statement crosses Miniflare's binding one call at a time.
2. Starts Miniflare on that copy, with one R2 bucket per storage bucket and one Queue per job.
3. Copies the instance's bindings into `env`, the `cloudflare:workers` stand-in that app code reads.
4. Returns `db` (the core database as `Database`), `getBucket`, `getQueue`, `reset` and `dispose`. `dispose` removes the file's copy. Each process that makes a copy first removes the copies, template builds and removal asides of processes that have exited, and any template no run has read for thirty days. The removal is best-effort: on Windows a copy stays locked while the Miniflare process that opened it runs, which can outlive the test process that started it, so a locked entry is kept with a warning and removed by a later run rather than failing the file that made the next copy; a read renews a template's age, so a template a worktree on another lockfile still reads is kept.

**A reaper and a read at once.** The reaper takes no lock against a read, and a read tolerates a template that vanishes under it: a renewal that finds the template gone builds it again, and a copy that finds its source gone rebuilds the template and tries the copy once more, so a second loss throws. The reaper judges a template immediately before removing it, so a read that renews it before that judgement keeps it. A read that renews it after the judgement does not keep it: the template is removed regardless, and the read finds it gone at its copy, or at a renewal after the rename, and builds it again. The reaper renames the template aside, to `remove-<its process id>-<random>` beside it, before the recursive removal starts, so a read finds the whole template or none of it, never one the removal has half taken apart. The aside is named like a copy or a build, so a removal a locked file stops is one a later run removes once that process has exited.

**Why no lock file between the reaper and the reads?** A lock a killed process holds outlives it. A reader that finds its template gone needs no coordination at all, since the template is rebuilt from its key.

The Workers test doubles (the object stubs, the bucket and queue doubles, `createUser` and the wrangler reader) are the `@esposter/db-mock/workers` entry, which only `apps/jobs` and `apps/realtime` import. Their types are the Workers globals, which `apps/web`'s browser and shared programs never load, so they live on their own entry.

**Why Miniflare instead of an in-process database?** It is the runtime's own D1, R2 and Queues, so a test exercises the SQL and bindings production runs. No file's state reaches another, since each opens its own copy of the template; only the template outlives the run, and it is keyed by everything it is built from, so a change to the migrations, the lockfile or the opener builds a new one.

**Why a bucket from `createMockBucket` boots its own Miniflare.** It returns a fresh bucket per call with its own `dispose`, used by files that open no database. Served from the database's instance, it would share its state across calls and with `reset()`, which empties every storage bucket, and a bucket-only file would boot D1 as well, so the second boot is kept. A suite takes one through `setupMockBucket` (`@esposter/db-mock/vitest`), which makes it before the suite's own hooks and disposes it after them, so a suite writes no hook for either; an app suite calls `setupMockStorageBucket` (`apps/web/server/services/storage/setupMockStorageBucket.test.ts`), which also records the bucket where `getBucket` reads it. Seeding and clearing between tests stay the suite's own.

**Environment cost.** Server tests — including almost every tRPC router test — run in the default `node` environment. They get **no DOM** — happy-dom is built by the nuxt environment only, so there is no manual happy-dom registration and node-env tests run without a `window`. A server test pays only the Miniflare boot + the auth `vi.mock` (plus the cheap global `fake-indexeddb/auto` polyfill). The one exception is a router that calls a Nuxt composable neither `createMockContext.test.ts` nor `shared/test/setup.ts` mocks, and such a router declares `// @vitest-environment nuxt` and pays the Nuxt environment build.

### 2. Bindings in place of service mocks

No cloud client is mocked. A service takes the binding it uses as a parameter, so a test passes `getBucket(...)` or `getQueue(...)` from `createMockDb` and no in-memory store stands in for a client. `reset()` empties the database and buckets after every test.

### 3. Wiring hub — `createMockContext.test.ts` and the session helpers beside it

`apps/web/server/trpc/createMockContext.test.ts` builds the mock context consumed by every tRPC router test. The session helpers sit one per file beside it: `getMockSession.test.ts` returns the default identity, `createMockAuthSession.test.ts` and `createMockUser.test.ts` build a session and a user, and `createMockCaller.test.ts` builds a caller over a context. The auth mock itself is registered once, by the shared test setup file.

**A test names its caller through its context.** Production reads the session once per request, in `createContext`, into `ctx.user` and `ctx.session`. A test builds the context itself, so it hands the caller in rather than mocking a session read: there is no queue, and a context's caller is fixed for its life.

**`createMockContext(authSession?)`** builds a full `Context` over the Miniflare database: the default identity when no caller is named, and signed out for `null`. The default user (base user) is inserted into the database and always available via `getMockSession()`; this user owns every room and resource a test creates.

**Identity helpers:**

| Helper                                     | What it does                                                                                                                  |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `getMockSession()`                         | The default identity the test acts as: one user and one session for the whole run.                                            |
| `createMockAuthSession(db, existingUser?)` | A fresh user with a session row, or, given a user, a second session (device) of theirs. A context built over it acts as them. |
| `createMockUser(db)`                       | A second user for the test to act on rather than act as.                                                                      |
| `createMockCaller(router, authSession?)`   | A router's caller over a fresh context acting as that caller: the default identity when none is named, signed out for `null`. |

Better-auth's own session read is still mocked in `shared/test/setup.ts` for the routes that read the cookie themselves (the socket routes and the asset route); the tRPC suites never reach it.

### 4. tRPC caller

Tests call procedures directly without HTTP:

```ts
const caller = createCallerFactory(userRouter)(mockContext);
await caller.readStatuses([userId]);
```

`createCallerFactory` (from `#server/trpc/index`) returns a factory that binds a `Context` to a router, producing a callable object that matches the router's procedure signatures.

## Test lifecycle

```text
beforeAll
  └─ createMockContext()     ← one DB + auth for the whole suite
  └─ createCallerFactory()   ← bind router to context

beforeEach
  └─ per-test setup only     ← vi.useFakeTimers(), fixture rows (e.g. a fresh room)

[ test body ]
  └─ createMockCaller(router, await createMockAuthSession(db))   ← when a non-owner caller is needed
  └─ caller.someProc(input)

afterEach
  └─ reset()                  ← empties every table and bucket
  └─ vi.restoreAllMocks()    ← restores spy implementations + clears call history
```

All cleanup — the database and its buckets — lives in `afterEach`, never `beforeEach`: the database persists for the whole suite, so each test empties what it wrote immediately instead of relying on the next test to sweep up before running. Tests stay order-independent and the suite's last test leaks nothing. `beforeEach` is reserved for per-test setup such as fake timers or fixture rows.

## Key files

| File                                                              | Role                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/db-mock/src/services/createMockDb.ts`                   | Miniflare setup, migrations and bindings                                                                                                                                                                                                           |
| `packages/db-mock/src/services/createMigratedMockDatabase.ts`     | The migrated template and each file's copy of it; its helpers are `copyTemplate.ts`, `getTemplateDirectory.ts`, `getTemplateKey.ts`, `removeAbandonedEntries.ts` beside it, and its not-found check is `@esposter/shared-node`'s `checkIsNotFound` |
| `packages/db-mock/src/vitest/setupMockBucket.ts`                  | A suite's bucket, made before its hooks and disposed after them                                                                                                                                                                                    |
| `packages/db-mock/src/vitest/setupMockDb.ts`                      | A suite's migrated database, made before its hooks, emptied after each test and disposed after the last                                                                                                                                            |
| `apps/web/server/services/storage/setupMockStorageBucket.test.ts` | The same, recorded where `getBucket` reads it                                                                                                                                                                                                      |
| `apps/web/server/trpc/createMockContext.test.ts`                  | `createMockContext`, the mock context every router test takes; the session helpers are beside it                                                                                                                                                   |

## Adding a new router test

1. No environment directive — router tests run in the default `node` environment. Add `// @vitest-environment nuxt` as the first line only when the router calls a Nuxt composable that neither `createMockContext.test.ts` nor `shared/test/setup.ts` mocks.
2. Import `createMockContext`, session helpers, and your router from their canonical locations.
3. Follow the `beforeAll → createMockContext → createCallerFactory` pattern.
4. Use the base user (from `getMockSession()`) as the room/resource owner.
5. Build a second caller with `await createMockCaller(router, await createMockAuthSession(db))` only when a non-owner caller is needed.
6. Reset the database in `afterEach` (not `beforeEach`).
