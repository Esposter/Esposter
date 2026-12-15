---
name: testing
description: Apply when writing .test.ts or .test-d.ts files, or deciding whether a change earns a test.
---

# Testing Conventions (Vitest)

## Settled — do not re-propose

- **A lint rule for constant scope** — an AST selector cannot ask the two whole-Program questions the exceptions turn on (a helper file, a binding read from a hoisted `vi.mock` factory or an awaited initialiser); `scripts/src/workspace/source/constantScope.test.ts` is the enforcer and asks both.
- **`isolate: false`, per project or globally.** Its apparent gain belongs to the package that fails under it, for the reason isolation exists (`references/running-the-suite.md`).
- **A lazy `await import(...)` inside a helper's hook, so a shared helper loads when collected alone.** The `typescript` skill's rule is a static top-level import, and a lazy one only hides what the helper depends on to get past a harness quirk. The duplication it would save is a few lines of hook across two suites, so a hook block whose helper cannot load on its own (a store that reaches Phaser or the Nuxt runtime at import) stays in its suites. Nothing enforces the loading beyond the run: a collected helper that cannot load fails its own file, and no lint rule can know what loads.
- **A count target for tests** — a cap or quota per package measures how many tests exist, not whether a regression is caught. The keep test in `references/what-earns-a-test.md` is the only gate on a test.

## Deep dives

Structure and helpers:

- `references/what-earns-a-test.md` — when deciding whether a subject earns a test at all, and which one.
- `references/test-placement.md` — when deciding which file a test goes in, or whether two checks over one directory are one suite.
- `references/suite-titles.md` — when a `describe`'s subject has no function reference, or its export is not camelCase.
- `references/module-scope.md` — when a test declares anything outside its `describe`, or `constantScope.test.ts` reports one.
- `references/case-tables.md` — when a test runs over a table of cases.
- `references/test-helper-files.md` — when a helper, fixture or hook block is shared between suites: one function per file, `constants.test.ts`, `setup*` fixtures, and a helper two packages share, which is a module of `@esposter/db-mock`.
- `references/wrapper-suites.md` — when two suites match modulo constants, or a suite tests a thin wrapper.
- `references/type-tests.md` — when writing a `.test-d.ts`, or asserting a `void` return.
- `references/router-test-setup.md` — when writing a tRPC router test: callers, mock sessions, seeded rows, naming.

Assertions and waiting:

- `references/assertions.md` — when writing a test's `expect` calls: the matcher, how much of the value, a void return, a call's arguments.
- `references/error-assertions.md` — when filling in the inline snapshot a thrown or rejected error is asserted with.
- `references/polling.md` — when a test waits for something to happen.
- `references/timers-and-hand-resolved-promises.md` — when a test fakes timers, pins the clock, or holds a call in flight.
- `references/awaiting-a-double.md` — when a test proves a caller awaits its side effect, orders two overlapping calls, or reads what a tRPC call caused.
- `references/overlay-writes.md` — when a test covers an optimistic write's view, a removal's tombstone, or two responses for one row.

Doubles:

- `references/module-mocks.md` — when reaching for `vi.mock` or a spy: whether the behaviour needs a double, and which seam.
- `references/colocated-mocks.md` — when a module is mocked in several suites, writing a `vi.mock` factory, or mocking `db` or a `Proxy` export.
- `references/client-trpc-calls.md` — when code under test calls tRPC from the client: `setupMswTrpc` and `trpcMsw`, never a mocked client.
- `references/mock-cleanup.md` — when choosing a mock's cleanup hook, queuing once-values, or stubbing a global or env var.
- `references/fabricated-ids.md` — when a mock returns a persisted entity, or a new foreign key turns a suite red.

Environment and running:

- `references/test-environment.md` — when a test needs a DOM, a layout engine or the nuxt runtime, or tests a composable with lifecycle hooks.
- `references/nuxt-environment-and-mounting.md` — when a test mounts a component: a routed link, a mount attached to the body, a dispatched event.
- `references/mounted-stores.md` — when a test seeds a store a mounted component reads, room-scoped stores included, or a suite reaches for its own Pinia.
- `references/platform-and-bundle-tests.md` — when a suite is skipped on some hosts, or its output depends on the host.
- `references/bundle-size.md` — when the bundle-size test fails, or a package's size record is in question.
- `references/running-the-suite.md` — when narrowing a run with `-t` or `-u`, or reading a failure only the full parallel run produces.
- `references/timeouts.md` — when a test, suite or config sets a timeout, or a test fails with `Test timed out`: the measurement and the ladder that decide whether a timeout is earned at all.
- `references/regression-proof.md` — when a regression test is about to be kept, and its fix is reverted for the end-of-work run.

## Structure

- **`test` not `it`** — always `test(...)`.
- **A test lives beside what it tests** — `Foo.ts` → `Foo.test.ts`, never folded into a nearby suite or moved to the module it scans (`references/test-placement.md`).
- **A snapshot is inline, or a file of what the code ships** — a renderer's markup, a parser's record, a parity table — kept beside what it holds as `<name>.snapshot.<extension>`, never in a `__snapshots__` folder (`toMatchSnapshot` and `toThrowErrorMatchingSnapshot` are banned by `vitest/no-restricted-matchers`). A rendered component nobody reads a property of earns no snapshot (`references/what-earns-a-test.md`). The suffix is what the formatter and the JSON lint skip, so the file stays as its test wrote it.
- **`describe(functionRef, …)`**, flat — a string only when no reference exists, naming the file's export; `describe.each` over a matrix is not a group (`references/suite-titles.md`).
- **Nothing but imports, pure helpers and hoisted mocks lives at module scope** — every constant is a `const` inside the `describe` (`references/module-scope.md`).
- **`test.each` for a table of cases, never a loop around `test`** (`vitest/prefer-each`), titled with `%s` (`references/case-tables.md`). A test whose title an openspec scenario quotes stays a literal `test("…")` with that title, outside any table, since the ticked-tasks check reads only literal titles (`scripts/src/workspace/docs/openspecTickedTasks.test.ts`).
- **`expect.hasAssertions()`** — top of every test body.
- **Assertions after all assignments** — `expect` calls follow that phase's operations and locals, after a blank line.
- **A `void` return is never assigned or asserted at runtime** — `await fn();` bare, or `resolves.toBeUndefined()` (`references/assertions.md`).
- **A component test never reads a mounted component's instance** — no `wrapper.vm`, so no faked child event through `vm.$emit` and no `vm.$nextTick`. It clicks the child's own element, reads the rendered DOM, or awaits `nextTick` (`references/nuxt-environment-and-mounting.md`, "Drive and read the DOM, never the instance").
- **Reuse utilities, and prefix factories `create*`** — look for an existing helper beside the code under test first; builders are `createRow`, never `make*`.

## Test data — the `test-values` skill

Every literal, id, date, path and fixture a test writes is that skill's: the canonical values, dates computed from the epoch, the three checks a string literal passes, and the shared-data shapes. This page assumes them.

## Warnings a suite prints

- **A warning or logged error from a suite is a defect, and the noisiest is traced first.** It buries the failure being diagnosed. Find where it starts and fix that, the test where its setup is unrealistic and the code where the behaviour is wrong; never silence or filter it.

## Assertions

- **`toStrictEqual` always**, exact counts, and `arrayContaining` never for an argv or an ordered sequence (`references/assertions.md`).
- **Never fragment-match a deterministic output** — the whole value with `.toBe(...)` or an inline snapshot, a runtime value the test holds interpolated in, never an element sampled from a knowable sequence (`references/assertions.md`).
- **Once + args → `toHaveBeenCalledExactlyOnceWith(...)`**, never the jest-extended once-with matcher (`references/assertions.md`).
- **`takeOne(arr, index)`** for `arr[index]` under `noUncheckedIndexedAccess` — not universal, prefer `find` when more idiomatic. **`assert.exists(value)`** narrows nullables and fails fast instead of `?? []`. Cloning: the `typescript` skill (`references/cloning.md`).
- **No unnecessary destructure** — for plain objects, read a property directly when used once. Stores and composables keep the destructure ordering of the `pinia` skill's `references/consuming-a-store.md`, unchanged in tests.
- **`toThrowErrorMatchingInlineSnapshot(...)` is the only accepted error assertion**, sync and async (`vitest/no-restricted-matchers`); `not.toThrow()` is not an error assertion and stays, as how a best-effort function proves it swallows what it should (`references/error-assertions.md`).

## Mocking

- **Mock the smallest seam that makes the behaviour reachable**, never re-declare a mock another file owns, and drive real state before faking it (`references/module-mocks.md`).
- **The cleanup hook follows how the mock was created**, never habit — the wrong one leaks an implementation or a queued once-value into the next test (`references/mock-cleanup.md`).
- **`vi.fn()` always takes its signature** — `vi.fn<(input: CreateEmojiInput) => Promise<void>>()`, the production input and return types imported rather than restated. A bare `vi.fn()` infers `unknown` parameters, so destructuring a recorded call is an implicit-`any` lint error and `mockResolvedValue` accepts anything.

## Optimistic Writes

- **A refused write is asserted on the view, and a removal on its tombstone** — a refusal restores nothing, and absence never removes a held row (`references/overlay-writes.md`).
- **Two responses for one row are ordered by their versions, not by arrival** — the older one is gated on the newer one's settle (`references/awaiting-a-double.md`).

## Reactive Effects and Timers

- **A `watch` callback and a re-render run on Vue's scheduler, never synchronously** — `await nextTick()` flushes them after the write that queued them; `flushPromises()` from `@vue/test-utils` when the callback itself awaits. With nothing queued, neither is written.
- **Fake timers, and any promise the test resolves by hand, follow `references/timers-and-hand-resolved-promises.md`** — one `vi.useFakeTimers({ now: 0, toFake: ["Date"] })` in `beforeEach` with an unconditional restore in `afterEach`, `toFake` narrowed rather than widened, and `Promise.withResolvers` instead of a `let` closed over by an executor.
- **Await the real completion signal, never a poll** — the repo-wide ban is `openspec/specs/architecture/no-polling/design.md`, and the test forms are `references/polling.md`.

## Running Tests

- **The touched tests are a session's one check, run in the background once at the end** — the rest are CI's (the `running-checks` skill).
- **Never run the full suite locally** — `pnpm test <paths> --run` over what the change touched (`references/running-the-suite.md`).
- **`-t "name"` is not a scope, and `-u` gets the narrowest path list** — read the snapshot diff before committing (`references/running-the-suite.md`).

## What to Test

**Every test earns its line or it is deleted** — the keep test in `references/what-earns-a-test.md` decides it. A test is the enforcement ladder's fifth rung (`openspec/specs/architecture/enforcement-ladder/design.md`), so a defect a type, schema, lint rule or shared constructor can hold gets that construction and no test.

- **A regression test is proven to fail before it is kept** — the end-of-work run that shows it is `references/regression-proof.md`.

- What never earns a line, and the subjects already decided: `references/what-earns-a-test.md`.
