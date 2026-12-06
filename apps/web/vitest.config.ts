import { getNuxtEnvironmentOptions } from "#configuration/nuxtEnvironmentOptions";
import { getVitestConfiguration } from "@esposter/configuration";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { defineVitestProject } from "@nuxt/test-utils/config";
import { defaultServerConditions, mergeAlias } from "vite";

// `defineVitestProject` builds its own config rather than taking the shared factory's, so the factory's test options
// Are handed in and only the app's own are written here: the project name every member is addressed by, the
// Vue worker flags, the env stub reset and a bench run's timeouts all arrive with it. The app's options go
// Through the factory rather than over its result, which lays them over the shared ones and under a bench run's.
// Its `resolve` is not taken, since `defineVitestProject` resolves the Nuxt wiring's own. The sibling-source
// Condition and the `cloudflare:workers` alias are set on that result below
const nuxtEnvironmentOptions = getNuxtEnvironmentOptions(import.meta.dirname);
const { test } = getVitestConfiguration(import.meta.dirname, {
  environmentOptions: nuxtEnvironmentOptions,
  // Cold "setupNuxt()" (the nuxt-env `beforeAll`) builds Nuxt on first use, which can exceed several minutes
  // On a loaded CI runner and trips "Hook timed out". 5 min gives the cold build ample headroom.
  hookTimeout: Temporal.Duration.from({ minutes: 5 }).total("milliseconds"),
  // DOM globals come from the nuxt environment itself: nuxt-env tests (`// @vitest-environment nuxt`)
  // Build their own happy-dom window, so no manual happy-dom registration is needed, and tests in
  // The node environment run without a DOM. Neither environment has IndexedDB at all, so `fake-indexeddb/auto`
  // Installs `indexedDB` and the IDB* constructors the app's IndexedDB cache needs; it's cheap and harmless where
  // Unused, so it stays global.
  setupFiles: ["fake-indexeddb/auto", "./shared/test/setup.ts", "./app/test/setup.ts"],
  // A `mountSuspended` in the nuxt environment costs a few seconds on its own, so a component test sits close
  // To Vitest's 5s default before the run is even parallel — and with sixteen workers sharing a machine the
  // Slowest of them tips over it. The failure reads as a flaky component rather than as a test that was
  // Always near the line, so give every test the headroom the environment actually needs
  testTimeout: Temporal.Duration.from({ seconds: 30 }).total("milliseconds"),
});
const vitestConfig = await defineVitestProject({ test });
// `defineVitestProject` is `resolveConfig` (all the nuxt wiring: plugins, aliases, runtime entry setup
// File, environmentOptions) plus one hardcoded `environment = "nuxt"` for every file. Restore the node
// Default so only `// @vitest-environment nuxt` files pay the nuxt environment cost — the wiring stays
// Intact, so per-file directives still resolve the nuxt environment.
vitestConfig.test ??= {};
vitestConfig.test.environment = "node";
// The live topic wake check's run-level half: it clears the records of an earlier run, then fails a full run that
// Leaves a watched procedure uncalled by every suite (`server/trpc/liveTopicWakeCheckGlobal.ts`). It joins the shared
// Factory's own global setup rather than replacing it
vitestConfig.test.globalSetup = [
  ...[vitestConfig.test.globalSetup ?? []].flat(),
  "./server/trpc/liveTopicWakeCheckGlobal.ts",
];
// The server environment alone resolves a sibling's source, which is what lets a `--changed` run reach the app's tests
// Through a package. The client environment, the Nuxt tests', stays on the built output: compiling the game packages'
// Components from source there fails on some runs with vize finding no file for a `<style src>`
// @TODO: no upstream issue — the client condition waits on ubugeeei/vize, filed once a small project reproduces it
vitestConfig.ssr = {
  ...vitestConfig.ssr,
  resolve: {
    ...vitestConfig.ssr?.resolve,
    conditions: [SOURCE_CONDITION, ...(vitestConfig.ssr?.resolve?.conditions ?? defaultServerConditions)],
  },
};
vitestConfig.resolve = {
  ...vitestConfig.resolve,
  // `cloudflare:workers` exists only in the Workers runtime, so the server's imports of it resolve to the
  // Package whose `env` `createMockDb` fills with the file's Miniflare bindings
  alias:
    mergeAlias(vitestConfig.resolve?.alias, { "cloudflare:workers": "@esposter/db-mock/cloudflare-workers" }) ?? {},
};

export default vitestConfig;
