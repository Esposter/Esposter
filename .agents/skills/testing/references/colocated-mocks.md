# Colocated Mock Files

Read when a module is mocked in more than one suite, when writing a `vi.mock` factory, or when mocking `db` or a `Proxy` export.

## One double per module, beside it

When a service is mocked across multiple test files, create a colocated `*.test.ts` next to the service. Import via `vi.mock(import(...), () => import(...))` — **no `async` keyword** (`import()` already returns a Promise).

**Reach for the colocated mock file before hand-rolling a factory.** A hand-rolled inline factory duplicates a double that usually already exists, and every file that rolls its own drifts from the others. Inline factories are fine where no colocated file exists — plenty of suites use them — but type the function itself (`vi.fn<() => Promise<Foo>>()`), never a bare `vi.fn()`: an untyped `vi.fn()` is `any`-shaped, so it silently stops matching the module's declared signature when that signature changes.

**An inline factory reads its double through a `vi.hoisted` holder, never a plain `const`.** `vi.mock` is hoisted above file scope, so a factory closing over a file-scope binding throws a `ReferenceError` before the first test runs. Declare a mutable holder the factory reads and each test assigns, so the double stays per-test while the registration stays hoisted:

```ts
const { fooMock } = vi.hoisted(() => ({ fooMock: {} as { current: () => Promise<Bar> } }));

vi.mock(import("#src/services/getFoo"), () => ({ getFoo: () => fooMock.current() }));
```

**A module whose export is a dynamic-path `Proxy` can only be mocked at the module seam.** `authClient`
(better-auth) resolves its methods through a `Proxy`, so `useSession` is not a configurable own property and
`vi.spyOn(authClient, "useSession")` throws rather than replacing anything. Its colocated
`app/services/auth/authClient.test.ts` is that seam: it composes the loosely typed doubles, one per helper file
beside it (`useSession.test.ts`, `signOut.test.ts` and the rest), into the cast `authClient`, and `app/test/setup.ts` registers it for every suite, so a suite drives the method
it imported from the mock file and registers nothing — never a per-file factory that re-rolls the cast. The
registration is global because the real client's session store outlives the component that read it: nanostores runs
its cleanup on a timer, and a suite that mounted such a component unmocked saw that cleanup fire after the
environment was torn down, as an unhandled `removeEventListener is not a function`. A suite that mounts a component
reading the session sets `useSession`'s return in a `beforeEach`. A Proxy no colocated file covers yet gets one, on the same shape.

## Placement and export

Place mock files directly next to the service, same directory, `.test.ts` suffix (`src/services/getFoo.ts` → `src/services/getFoo.test.ts`).

**Export with the real name — never a `Mock` suffix** (e.g. `getFoo`, not `getFooMock`). This lets `vi.mock(import("real"), () => import("real.test"))` work and lets tests import from the real path to get the mock. Centralize all `as unknown as` casts in the mock file. Every mock-only `.test.ts` ends with the `describe.todo` placeholder that `test-helper-files.md` sets for helper files:

```ts
// src/services/getFoo.test.ts — export the real name, cast here, end with describe.todo
export const getFoo = <T extends BarType>(type: T): Promise<Bar<BarEntityMap[T]>> =>
  Promise.resolve(new MockBar<BarEntityMap[T]>("", type) as unknown as Bar<BarEntityMap[T]>);

describe.todo("getFoo");
```

**A module mocked through a colocated `*.test.ts` must be imported at module scope, never with `await import(...)` inside a test body.** The factory is evaluated at the mocked module's first import, so a first import from inside a test evaluates the mock file — and the `describe.todo` every such file carries — while a test is running, which Vitest rejects with `There was an error when mocking a module` / `Calling the suite function inside test function is not allowed`, naming the mock file rather than the import that triggered it. This is specific to the `() => import("real.test")` form: an inline factory registers no suite, so a lazy import of a module mocked that way is fine. Nothing is wrong with the registration itself either — a factory evaluated during collection, the normal case, registers no suite anywhere, so mocked modules cost their importers nothing.

## Usage in test files

```ts
vi.mock(import("#src/services/getFoo"), () => import("#src/services/getFoo.test"));
```

**A mock every suite wants is registered once in the package's vitest `setupFiles`, never per file.** A `vi.mock` is hoisted only within the file that writes it, so one written in a shared helper module (e.g. `createMockContext.test.ts`) intercepts a test file's own direct import of the same module only when the helper happens to evaluate first — reorder the imports, or move one out of the suite file, and the module is silently unmocked. That dependence on import order is the reason a registration tends to get copied verbatim into every suite that reads through it. A setup file runs before the test module is imported, so it covers every path regardless of order. In this repo the shared registrations are made in `apps/web/shared/test/setup.ts`, and the client's in its twin `apps/web/app/test/setup.ts`, since `shared/` may not import the app tree; those are the two places they are registered. A registered double answers the shape a suite that never names it reads (the auth client's `useSession` is signed out); a test file adds its own `vi.mock` only for a double that is specific to it (an inline factory over local state).

**A setup file imports nothing a pure file does not use.** It runs for every test file, isolated, and every node-environment web file resolves the sibling packages to source, so one static import of a server double pulls the `@esposter/db-schema` and `@esposter/db` barrels into a file that tests a string helper, and that load was most of such a file's time. A server double loads inside its `vi.mock` factory (the `TOPIC` binding is installed when `publishTopicsBestEffort` loads), and the checked caller registers its hooks when its module loads (`createWakeCheckedCaller.test.ts`), so only a file that reaches the server pays for it.

When a test needs to call the mock directly (assert on calls / read mock state), import from the **real path** — Vitest intercepts it and returns the mock:

```ts
import { getFoo } from "#src/services/getFoo";
const bar = await getFoo(BarType.Baz);
```

- Typed `vi.mock(import(...))` enforces type compatibility — casts stay in the mock file, never in individual tests.
- If a double does not satisfy the type it stands in for (a Workers binding's private members, say), fix the double first. Use `as unknown as` in the mock `.test.ts` only when the type's private members make structural compatibility impossible.
- **A store's double is a `defineStore` of the real store's id**, its actions spies typed against the real store's members, so a module mock's type holds and no suite casts. The id repeats the real store's on purpose, which `pinia/no-duplicate-store-ids` is off for in test files. A suite asserting on an action imports its spy by name, since Pinia wraps the actions a store returns and a wrapper is not a spy.
- **Never import a mocked export from the `.test` file in tests** — reach it through the real module path. Only a double the real module has no export for (a method of a Proxy, such as `useSession`) is imported from the mock file by name.

## `db` mock exception — getter pattern stays inline

A handler suite's `db` mock in the jobs or realtime Worker cannot be centralized; it needs a getter so each test's `beforeAll`-initialized `mockDb` is lazily evaluated per-access:

```ts
// Must stay inline in each test file — not extractable to a shared mock file
let mockDb: Database;

vi.mock(import("#src/services/shared/db"), () => ({
  get db() {
    return mockDb;
  },
}));
```

`mockDb` must be at module level (not inside `describe`): `vi.mock` is hoisted to module scope; the getter closes over `mockDb` at the factory's lexical scope, so `let mockDb` inside `describe` would be out of scope.

## Where a helper module may not live

**Never add a non-`.d.ts` module under `apps/web/shared/` for test helpers.** `.nuxt/tsconfig.app.json`, which Nuxt generates and `apps/web/tsconfig.json` references, includes `../shared/**/*.d.ts` only, so a `.ts` helper there resolves for vitest but not for the type check — and importing one from `shared/test/setup.ts` breaks auto-import resolution across the whole app project, as phantom `Cannot find name 'ref'` errors nowhere near the file. Keep helpers colocated with their test, or beside the source they fake (`server/services/storage/getBucket.test.ts` exports the fake for `getBucket`, over the Miniflare buckets `createMockBucket` makes).
