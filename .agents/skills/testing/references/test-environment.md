# The Test Environment

Read when a test needs a DOM, a layout engine or the nuxt runtime, or a composable under test registers lifecycle hooks.

## `node` by default, `nuxt` by directive

**Every package defaults to the `node` environment**, including `apps/web`. `defineVitestProject` (`@nuxt/test-utils/config`) hardcodes `test.environment = "nuxt"` for the whole project, so `apps/web/vitest.config.ts` explicitly resets it to `"node"` after the call — `defineVitestProject` is just `resolveConfig` (all the nuxt wiring: plugins, aliases, runtime entry setup file, environmentOptions) plus that one hardcode, so the reset gives node by default, per-file `// @vitest-environment nuxt` directives opt into the nuxt environment (the wiring stays intact, so the directive resolves).

The `// @vitest-environment nuxt` directives are **load-bearing** — never remove one without moving the test off nuxt-runtime features.

- **No directive = no DOM.** A directive-less app test runs in node: no `window`, `checkIsServer()` returns `true`. To exercise a **client** path in a node-env test, stub it: `vi.stubGlobal("window", {})`; server path in any env: `vi.stubGlobal("window", undefined)` (+ `vi.unstubAllGlobals()` in `afterEach`). Prefer env-agnostic stubbing over relying on the ambient environment when the code branches on `checkIsServer()`.
- **Add `// @vitest-environment nuxt` only when the test needs the nuxt runtime**: `mountSuspended`/`renderSuspended` from `@nuxt/test-utils/runtime`, or stores/composables calling `useNuxtApp()`/`useRouter()` at setup time. Apply the criteria; don't copy another file because it has the directive.
- tRPC router tests stay node-env: `createCallerFactory` is pure `@trpc/server`, and the Nitro runtime a middleware reaches (`useRuntimeConfig`) is mocked in `shared/test/setup.ts`.
- **Bindings come from Miniflare.** A suite that reads D1, R2 or a queue gets them from `createMockDb()` (`packages/db-mock/src/services/createMockDb.ts`), which opens each file its own copy of the database the real migrations build, in a Miniflare instance, so the SQL under test is the SQL production runs.
- **`cloudflare:workers` aliases to `@esposter/db-mock/cloudflare-workers`**, an entry that imports nothing, never to the package's barrel. The web setup file reads `env` from it, so every web test file loads it, and the barrel's `createMockDatabase` would load Miniflare into all of them, most of which open no database.
- **The environment variables a test reads are already set.** `shared/test/setup.ts` stubs `MOCK_ENVIRONMENT_VARIABLES` before every test, typed against `WebEnvironmentVariables`, so server code reads `process.env.X` as a defined string and a test never guards for it. A test that needs one different, or absent, calls `vi.stubEnv` itself; the config restores every stub after the test. `openspec/specs/architecture/environment/design.md` owns the rest.

**DOM comes from the nuxt environment, not setup.ts.** The nuxt environment builds its own happy-dom `window`/`document` (and `mountSuspended` attaches to its own `#test-wrapper`), so there is **no** manual happy-dom registration. `fake-indexeddb/auto` stays a global setup file: it only assigns the `indexedDB` global and the IDB\* constructors, and the cache composable (`usePaginationCache`) opens databases through the shared wrapper transitively across many tests, so scoping it isn't worth the surface area (`openspec/rejected/architecture/indexed-db-mock/design.md`).

A suite that stops loading after a bump reads the `environmentOptions.nuxt` options in `@nuxt/test-utils`' `dist/config.mjs` before any hold (`dependency-updates` skill, `references/holding-a-dependency.md`). Its `"nitroEnvironment"` option is left off: it forces dev mode and brings Nitro's compiler mocks into the suites, so `apps/web/vitest.config.ts` aliases `#internal/nuxt/host`, the one module they need from it, and inlines `nitro-server`, since an alias reaches only a module Vite loads.

## A layout engine: a package's browser suite

What happy-dom cannot show — a box's width, a media query, a frame's isolation — is a `*.browser.test.ts` beside the code it checks, in a package that holds no Nuxt. The default run excludes it, and the package's `vitest.browser.config.ts` (`getVitestBrowserConfiguration`) runs it in the machine's Edge (on Linux, which has none, in the Chromium Playwright installs, on ANGLE's software GL; `Nightly.yaml`'s `browser` job runs every `*.browser.test.ts` that way, on its nightly schedule and on dispatch, `openspec/specs/architecture/monorepo-tooling/design.md`, `## CI job shape`), and genshin-world's setup file fails any browser test whose body logs a Vue warning (`recordConsoleWarnings` in `packages/genshin-world/parity/setupBrowser.ts`). The app has no browser suite: a browser run there boots Nuxt, which costs more than the check is worth, so a layout claim about the app's own components waits until its code is extracted into such a package. A suite whose scene runs a compute pass needs a WebGPU adapter, which a hosted runner lacks: it gates on the adapter `window.navigator.gpu?.requestAdapter()` answers, as `World/Session/Index.browser.test.ts` does, never on `navigator.gpu` alone, which a runner with no adapter still exposes. A browser run loads the stylesheets its tests import, so a worktree runs it only once the packages those stylesheets come from are built.

## Composables with lifecycle hooks

Use `mountSuspended` from `@nuxt/test-utils/runtime` with a minimal wrapper when `onMounted`/`onUnmounted` are needed:

```ts
describe(useMyComposable, () => {
  const mountComposable = () =>
    mountSuspended(defineComponent({ render: () => h("div"), setup: () => useMyComposable() }));
  // each test: await mountComposable(); then await flushPromises();
});
```

The shared setup unmounts it after the test (`references/nuxt-environment-and-mounting.md`), so the suite keeps no wrapper for teardown.
