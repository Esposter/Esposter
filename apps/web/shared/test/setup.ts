/* oxlint-disable no-underscore-dangle -- runtime: marker property name is owned by @nuxt/test-utils; Pinia's store
   registry has no public accessor, and `$dispose` removes each entry */
import type { Pinia } from "pinia";

import { MOCK_ENVIRONMENT_VARIABLES } from "#shared/services/environment/constants.test";
import { checkIsServer } from "@esposter/shared";
import { config } from "@vue/test-utils";
import { afterAll, afterEach, beforeEach, vi } from "vitest";
import { vaporInteropPlugin } from "vue";

// The node environment has no storage at all: the shared Vitest configuration switches node's own Web Storage
// Off, so the `afterEach` clear below — which every file here runs, whichever environment it is in — would die
// On the missing global. The nuxt environment needs nothing: happy-dom's own working `Storage`
// Lands on the global, so the assignment is **guarded** rather than unconditional. Assigning over it
// Would throw `Cannot set property localStorage of #<GlobalWindow> which has only a getter`, because a DOM
// Global assigned here reaches the window itself, and take down every suite in the environment at load.
class MemoryStorage implements Storage {
  get length() {
    return this.#store.size;
  }

  readonly #store = new Map<string, string>();

  clear() {
    this.#store.clear();
  }

  getItem(key: string) {
    return this.#store.get(key) ?? null;
  }

  key(index: number) {
    return [...this.#store.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.#store.delete(key);
  }

  setItem(key: string, value: string) {
    this.#store.set(key, value);
  }
}

globalThis.localStorage ??= new MemoryStorage();
globalThis.sessionStorage ??= new MemoryStorage();
// Every mount a suite makes is a virtual-DOM tree, so Vue's interop plugin is installed on each one: a Vapor component
// Mounted in it renders, and a virtual-DOM component inside a Vapor one does too. A virtual-DOM component is unchanged.
// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the install once no suite mounts a Vapor component
// Inside a virtual-DOM tree (task 7.2)
config.global.plugins.push(vaporInteropPlugin);
vi.mock(import("#server/services/queue/getJobQueue"), () => import("#server/services/queue/getJobQueue.test"));
// A topic's object lives in the realtime Worker, so a published topic is recorded where a test can read it. The binding
// Is written into the db-mock env when the one module reading it loads, so a file that never publishes never loads the
// Schema the mock namespace is built on
vi.mock(import("#server/services/realtime/publishTopicsBestEffort"), async (importOriginal) => {
  const { env } = await import("cloudflare:workers");
  const { bindMockTopicNamespace } = await import("@esposter/db-mock");
  bindMockTopicNamespace(env);
  return importOriginal();
});
// The user object client redirects to its colocated in-memory double, here rather than in an imported helper such as
// `createMockContext.test.ts`: a `vi.mock` is hoisted only within the file that writes it, so one registered from an
// Imported module never intercepts
// A test file's own direct import of the same composable. A setup file runs before the test module is imported, so
// Registering once here covers both. The factory is lazy, so a test that touches no user object pays nothing.
vi.mock(
  import("#server/composables/realtime/useUserObject"),
  () => import("#server/composables/realtime/useUserObject.test"),
);
vi.mock(
  import("#server/composables/realtime/useRoomObject"),
  () => import("#server/composables/realtime/useRoomObject.test"),
);
vi.mock(
  import("#server/composables/realtime/useCallObject"),
  () => import("#server/composables/realtime/useCallObject.test"),
);
// A bucket binding is read through the Worker's env, which Node does not have. Its buckets are made by the suite that
// Uses them, into the mock's own record, so the read stays synchronous as the binding is
vi.mock(import("#server/services/storage/getBucket"), () => import("#server/services/storage/getBucket.test"));
// The better-auth session is registered here rather than beside the context helpers: it reached a suite only when that
// Module happened to load before the suite's router did.
vi.mock(import("#server/auth"), () => import("#server/auth.test"));
// The global database reads its Worker binding when its module loads, before a suite has made the mock database that
// Fills the binding, so it is registered over a double that reads the binding on first use
vi.mock(import("#server/db/index"), () => import("#server/db/index.test"));
// Every suite's caller runs through the live topic wake check, which asks each read again after a write and fails a
// Read whose answer a write changed without a topic the write published waking it (`liveTopicWakeCheck.test.ts`). The
// Check registers its own hooks as it loads, so only a file that builds a caller loads it and the schema it reads
vi.mock(import("#server/trpc/index"), () => import("#server/trpc/indexWithWakeCheck.test"));
// A stub returns a fraction of the config, which the typed `import()` form holds to the real return type
/* oxlint-disable-next-line vitest/prefer-import-in-mock -- limit: the stubbed runtime config is a fraction of the real
   one */
vi.mock("nuxt/server", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRuntimeConfig: () => ({
    // Nuxt's generated `#internal/nuxt/paths` reads `useRuntimeConfig().app.baseURL` at module scope
    // (via `#build/fetch`'s eager `$fetch.create`), so the mock must carry the standard `app` defaults.
    app: { baseURL: "/", buildAssetsDir: "/_nuxt/", cdnURL: "" },
    public: { assets: { baseUrl: "https://assets.example.com" } },
  }),
}));
// The first mountSuspended in a worker pays a one-time cold cost: the Nuxt app graph is evaluated and its
// Plugins applied on first mount. Charged inside a test body it can blow the per-test timeout. Warm it once per
// Worker so that cost lands in a hook (billed to the generous
// `hookTimeout`, not a test's testTimeout), keeping per-test timings honest — written once here for every file
// Rather than duplicated per file. It must be a beforeEach, not a beforeAll: the nuxt env registers its own
// `beforeAll(setupNuxt)` after this setup file, and beforeAll order is registration order, so a beforeAll here
// Runs before the app is built; every beforeEach runs after all beforeAlls, so the app is ready by then. The
// Module-scoped flag keeps the warm-up to the first test of the worker. Node-env files
// (`checkIsServer()` — no `window`) skip it — they never mount, and importing the nuxt runtime there would break them.
// Plain happy-dom files (a `window` but no Nuxt app) skip it via the env's own marker — mounting there would crash.
let isNuxtRuntimeWarm = false;
// A genuine top-level fork: checkIsServer() guards the read, and the marker is set only on the happy-dom environment.
// oxlint-disable-next-line selector-ban/no-restricted-syntax -- runtime: the read is the environment question itself
if (!checkIsServer() && "__NUXT_VITEST_ENVIRONMENT__" in window && window.__NUXT_VITEST_ENVIRONMENT__)
  beforeEach(async () => {
    const [{ mountSuspended }, { useNuxtApp, useRouter }, { setActivePinia }, { defineComponent, h }] =
      await Promise.all([import("@nuxt/test-utils/runtime"), import("nuxt/app"), import("pinia"), import("vue")]);
    if (!isNuxtRuntimeWarm) {
      isNuxtRuntimeWarm = true;
      (await mountSuspended(defineComponent({ render: () => h("div") }))).unmount();
      // The app's initial navigation settles on its own schedule and replaces the route when it lands, so a suite that
      // Writes route params before then loses them to it — the first test's reads, whenever an answer arrives later
      // Than that navigation, find no route id. Waiting for it here puts every test after it
      await useRouter().isReady();
    }
    // One Pinia per environment — the app's own, emptied before every test. Every store action re-activates the Pinia
    // Its store belongs to, and the app calls actions on its own stores whenever it likes (a plugin's head-render or
    // `afterEach` hook), so a suite holding a second Pinia of its own reads the app's from that moment on.
    // `@pinia/nuxt` types `$pinia` only for the app's own tsconfig, so `shared/` reads it as `unknown`
    const $pinia = useNuxtApp().$pinia as Pinia;
    for (const store of $pinia._s.values()) store.$dispose();
    $pinia.state.value = {};
    setActivePinia($pinia);
  });
// A component a test mounts is unmounted after it, so nothing it teleported, listened to or scheduled reaches the next
// Test. A test's own `unmount()` is left only where unmounting is what it checks. Node-env files never mount
if (!checkIsServer()) {
  const { enableAutoUnmount } = await import("@vue/test-utils");
  enableAutoUnmount(afterEach);
}

// Stubbed before every test rather than once, since the config restores every stubbed variable after each one. A test
// That needs a variable different, or absent, stubs it itself after this runs
// The nuxt environment's hook above is registered only inside its own guard, so this one cannot join it
// oxlint-disable-next-line vitest/no-duplicate-hooks -- runtime: the hook above sits inside its own guard
beforeEach(() => {
  for (const [name, value] of Object.entries(MOCK_ENVIRONMENT_VARIABLES)) vi.stubEnv(name, value);
  // A server test's clock is frozen at the instant it starts, so an answer that holds a presigned address, or any time
  // It reads from the clock, is the same when the wake check asks it again. Only `Date` is faked, so
  // Timers run as they do
  if (checkIsServer()) vi.useFakeTimers({ now: Date.now(), toFake: ["Date"] });
});

// Every fire-and-forget a test started settles inside it — the tRPC error link's session check and its login
// Navigation among them — so none runs on once the environment is torn down, where `history` and `window` are gone.
// Vitest runs a file's after hooks last-registered first, so the drain lands before the auto-unmount above. A test that
// Leaves one never settling fails here within the timeout rather than holding the run for the whole hook timeout. The
// Drain is imported as the hook runs: this file's own imports load before the environment's module graph, so a static
// One reaches a second copy of `@esposter/shared` whose set holds none of the work the app and the tests start
afterEach(
  async () => {
    const { waitForSynchronizedFunctions } = await import("@esposter/shared");
    await waitForSynchronizedFunctions();
    globalThis.localStorage.clear();
    globalThis.sessionStorage.clear();
    if (checkIsServer()) vi.useRealTimers();
  },
  Temporal.Duration.from({ seconds: 10 }).total("milliseconds"),
);

afterAll(() => {
  vi.restoreAllMocks();
});
