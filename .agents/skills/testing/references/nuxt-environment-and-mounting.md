# Mounting Components

Read when a test mounts a component — a routed link, a mount attached to the body, or an event dispatched at it.

## `mountSuspended` stubs `RouterLink`, so link-active assertions pass vacuously

The mount helper overrides the app's global `RouterLink` with its own component that has no static `useLink`. Anything deriving state from the link — a tab or navigation row's current-page highlight above all — then takes its no-router branch: no `href`, never active, so an assertion that the wrong element is _not_ highlighted holds no matter what the component does. Pass the real component back in; `global.components` wins over the helper's defaults:

```ts
import { RouterLink } from "vue-router";

await mountSuspended(Foo, { global: { components: { RouterLink } }, props, route: "/" });
```

The `route` option resolves against the app's real routes, so route matching (params, catch-alls) behaves exactly as it does in the browser.

A link component that resolved its destination renders as an `<a>`; one that never saw the router renders no `<a>`. That tag
is therefore the assertion that the real component was passed back in — `toBe("A")` fails against the stub.

## Every mount is unmounted after its test, by the shared setup

`attachTo: document.body` — what a dialog, a popover or any focus assertion needs — puts the component in the one
document every test in the file shares, and a mount that outlives its test leaves its open panel or focused button
for the next: in a `describe.each` over the styles, one style's focused trigger answers the next style's
`document.activeElement` check. `shared/test/setup.ts` therefore calls `enableAutoUnmount(afterEach)` for every
DOM file, so a test writes no teardown `unmount()` and no suite calls it again (it throws on a second call). A test
calls `unmount()` itself only where unmounting is what it checks — an editor torn down once, a listener released —
and an element the test appends itself — an anchor to hang a panel off — is removed with `onTestFinished`.

## A dispatched event whose handler is async leaves a promise nobody holds

`element.dispatchEvent(e)` returns a `boolean`, so an `async` handler behind it — a template `@click` that awaits `navigateTo`, a mutation, any `await` at all — settles after the environment is torn down, and the run dies as a `statusCode: 500` attributed to whichever file was unlucky. Assertions on the event itself (`defaultPrevented`) are set synchronously during bubbling, so nothing you assert on depends on that promise — the only question is where it lands.

- **In-process work: `await flushPromises()`** between the dispatch and the assertion. Enough for anything that stays in microtasks — a store write, a mocked mutation.
- **A real navigation: stub it, don't wait for it.** `navigateTo` resolves route middleware through a dynamic import served by Vite's module runner — real I/O, not microtasks — so `flushPromises()` returns long before it lands and the load hits a dead environment (`EnvironmentTeardownError: Cannot load '/app/middleware/guest.ts' … after the environment was torn down`). Awaiting harder cannot fix it; a test that asserts on the row's cancelled default has no stake in the destination, so take the router out of the picture at file scope (hoisted, so once per file):

```ts
mockNuxtImport("navigateTo", () => vi.fn<typeof navigateTo>());
```

`typescript/no-floating-promises` will not save you here — it sees `dispatchEvent`'s `boolean`, not the handler Vue invokes — though it does cover the forms written directly in a test (a bare `navigateTo(...)`, an un-awaited `.trigger()`). Vitest exits `1` on an unhandled error even when every test passes, so this does fail the build; it fails it **intermittently**, since the promise only loses the race when teardown is prompt. A suite that passes alone and fails in the full run is this shape until proven otherwise.

## Drive and read the DOM, never the instance

A component compiled without a virtual DOM has no instance proxy, so a test that emits from a child's `vm`, reads `vm.$nextTick` or reads state a component never exposed has nothing to read there, and the same test would fail the day that component converts. Every such call has a replacement that runs in both modes, picked by what the test is checking:

| The test is checking                 | It does                                                                                                  |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------- |
| a user action on a child             | clicks or types on the child's own element, since a faked child event tests only that the parent listens |
| what the component shows             | reads the rendered DOM                                                                                   |
| the next tick                        | awaits the `nextTick` import, or `flushPromises`                                                         |
| state a component exposes on purpose | reads it through `vm` under a lint directive that says the component exposes it                          |

The moves are shared helpers, so a test reads as what a person does:

- `setFieldValue`, `chooseOption`, `chooseFile` and `submitForm` in their own files beside `apps/web/app/components/Ui/` (`setFieldValue.test.ts`, `chooseOption.test.ts`, `chooseFile.test.ts`, `submitForm.test.ts`) find a field by its label, open a select and click its option by value, pick a file through the file input, and submit through the form's own submit. `UiFileField` refuses a file its `accept` rejects before it speaks, so a picked file carries a type the field takes.
- `mountComposable` in `apps/web/app/composables/shared/mountComposable.test.ts` composes a composable inside a mounted component and hands back what it returned with its refs unwrapped, so a test reads the result and never the component's instance.
- `mountSuspendedInHost` in `apps/web/shared/test/mountSuspendedInHost.test.ts` (a helper-only `.test.ts`, its `describe.todo` placeholder as `mountInHost.test.ts` has) takes `mountSuspended`'s options and mounts the component as the child of a virtual-DOM host, so the mount is the same whether the component compiles as virtual DOM or as Vapor.
- A read the DOM cannot reach stays, under a directive whose reason opens with its kind: `exception` for a binding the component exposes on purpose and the test is about, `runtime` for what the test environment cannot supply, such as the canvas frame's document under happy-dom. One such read in a file is a file-level directive, the form the comments rule asks for.

A child component of the app's own is not found once it compiles to Vapor, so a test reads none of its `props()` or `emitted()` either: it reads what the child renders, or listens through a callback prop. A third-party or suite-declared component is found as ever. The mounted root's own `props()`, `setProps()` and `emitted()` are not part of this rule. Whether they work on a component compiled without a virtual DOM is decided by the test utilities' own support for it, which has not shipped, so they are revisited when it does.
