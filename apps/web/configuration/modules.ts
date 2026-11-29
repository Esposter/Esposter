import type { HostedAssetKeysModuleOptions } from "hosted-assets";
import type { NuxtConfig } from "nuxt/schema";
import type { ModuleOptions } from "trpc-nuxt-module";

import { TRPC_CLIENT_PATH } from "#src/services/trpc/constants";

import { tresCustomElements } from "../../../packages/genshin-world/scripts/tres/tresCustomElements.ts";

// The workspace's own modules are registered by their source rather than their package name: `nuxt prepare` loads every
// Module from the app's `postinstall`, before any workspace package is built, and a name resolves to the `dist` a fresh
// Clone does not have yet
const NUXT_SECURITY_MODULE_PATH = "../../packages/nuxt-security-module/src/module.ts";
const TRESJS_NUXT_MODULE_PATH = "../../packages/tresjs-nuxt/src/module.ts";
const UNPLUGIN_PWA_NUXT_MODULE_PATH = "../../packages/unplugin-pwa-nuxt/src/module.ts";
const HOSTED_ASSETS_KEYS_MODULE_PATH = "../../packages/hosted-assets/src/internal/module.ts";
// The dungeons game's key map is written at install from its committed lock, with each key named by its path under the
// Scope
const dungeonsKeysModule: [string, HostedAssetKeysModuleOptions] = [
  HOSTED_ASSETS_KEYS_MODULE_PATH,
  {
    keysPath: "shared/generated/hostedAssetKeys/dungeonsKeys.ts",
    lockPath: "shared/generated/hostedAssets/dungeonsLock.json",
    product: "Dungeons",
  },
];
// The tRPC module's options are the router and context the generated handlers import, the endpoints they are
// Registered at, and the keep-alive the WebSocket handler pings its connections with
const trpcNuxtModule: [string, ModuleOptions] = [
  "../../packages/trpc-nuxt-module/src/module.ts",
  {
    createContext: { from: "#server/trpc/context", name: "createContext" },
    endpoint: TRPC_CLIENT_PATH,
    router: { from: "#server/trpc/routers/index", name: "trpcRouter" },
  },
];
// @TODO: https://github.com/vitest-dev/vitest/issues/11842 — add unplugin-pwa-nuxt to the Vitest branch below once a
// Virtual id starting with `/` loads under Vitest on Windows. Unit tests need only the modules whose
// `runtime/auto-imports` they actually exercise. The rest are SSR/build/styling concerns that don't run under Vitest
// But DO break or slow Nuxt config resolution — E.g. unplugin-pwa-nuxt builds a service worker, @nuxtjs/seo's
// `nuxt-schema-org` plugin Leaks an EnvironmentTeardownError after teardown, and nuxt-security-module adds headers/CSP
// Nothing asserts.
export const nonVitestModules: NonNullable<NuxtConfig["modules"]> = [
  "@nuxt/fonts",
  "@nuxt/image",
  "@nuxt/scripts",
  "@nuxt/test-utils/module",
  "@nuxtjs/seo",
  "@pinia/nuxt",
  "@unocss/nuxt",
  ["@vizejs/nuxt", { compiler: { customElements: tresCustomElements }, lint: false }],
  "@vueuse/nuxt",
  NUXT_SECURITY_MODULE_PATH,
  TRESJS_NUXT_MODULE_PATH,
  trpcNuxtModule,
  dungeonsKeysModule,
  UNPLUGIN_PWA_NUXT_MODULE_PATH,
];
// Allowlist instead of subtract: add a module to the Vitest branch only when a test needs it (then re-run).
// @TODO: https://github.com/ubugeeei-prod/vize/issues/14055 — `@vizejs/nuxt` gave a component's module the id
// `<file>.vue?vue&vize`, so `nuxt:component-name-plugin` and unhead's `useSeoMeta` transform skipped it. That id is
// Fixed in 0.816.0, but on 0.817.0 the Vize module still fails 82 of 592 tests here: its compiled code imports
// `createElementBlock` from `#imports`, which the test run's unimport does not resolve. Not filed upstream yet. The
// Module joins this branch once that import resolves, and the app's `typescript` stays for `@vue/compiler-sfc`
export const modules: NonNullable<NuxtConfig["modules"]> = process.env.VITEST
  ? ["@nuxt/image", "@nuxt/scripts", "@nuxt/test-utils/module", "@pinia/nuxt", "@vueuse/nuxt", trpcNuxtModule]
  : nonVitestModules;
