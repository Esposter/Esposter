import type { App } from "vue";

import { NuxtImgStub } from "#parity/NuxtImgStub";
import { NuxtTimeStub } from "#parity/NuxtTimeStub";
import { recordConsoleWarnings } from "genshin-interface";
import { HOSTED_ASSETS_CACHE_NAME } from "hosted-assets";
import { aroundEach, beforeAll, expect } from "vitest";
import { config } from "vitest-browser-vue";
import { vaporInteropPlugin } from "vue";

// Cache Storage belongs to the origin, which every file of the suite shares, so a hosted object an earlier file stored
// Is answered from the cache by a later file, with no request. The suite's own hosted cache is emptied before each
// File's imports run, so every file starts from the state it has run alone from
await caches.delete(HOSTED_ASSETS_CACHE_NAME);

// The app registers NuxtImg and NuxtTime globally, so the suites do too. A stub in `global.stubs` is applied to the
// Virtual-DOM vnodes test-utils builds, which a Vapor child never is, so a Vapor child would resolve to no component
const nuxtComponents = {
  install(app: App) {
    app.component("NuxtImg", NuxtImgStub);
    app.component("NuxtTime", NuxtTimeStub);
  },
};

beforeAll(() => {
  // A page gives a canvas a box with an area, and a canvas with none draws no frame, so each mount's container fills
  // The page the way the app's screens do. A test of a box with no area mounts into a container of its own, whose
  // Inline style wins
  const containerStyle = window.document.createElement("style");
  containerStyle.textContent = 'body > div[data-testid^="__vitest_"] { height: 100dvh; }';
  window.document.head.append(containerStyle);
});

// A Vapor tree mounts through the virtual DOM's wrapper only with interop installed, and a stub below is a
// Virtual-DOM component that a Vapor child builds through it
config.global.plugins = [...(config.global.plugins ?? []), vaporInteropPlugin, nuxtComponents];
// Pinia reads `this.$id` in every action it wraps, and Vize compiles a template's call of a destructured store
// Action to read it off the dev setup-state proxy, which warns for any key it does not hold. The warning names no
// Defect of ours, and no other one is let through
// @TODO: https://github.com/ubugeeei-prod/vize/issues/14745 — drop this filter once every position reads the binding
// From `$setup`
const PINIA_ID_WARNING = '[Vue warn]: Property "$id" was accessed during render but is not defined on instance.';
// A browser test whose body logs a Vue warning fails by name, as a visual case does for its fixture
aroundEach(async (runTest) => {
  const messages = await recordConsoleWarnings(runTest);

  /* oxlint-disable-next-line vitest/no-standalone-expect -- runtime: aroundEach is a hook, and its expect fails the
     test it wraps */
  expect(
    messages.filter((message) => message.startsWith("[Vue warn]") && !message.startsWith(PINIA_ID_WARNING)),
    "the console logged a Vue warning while the test ran",
  ).toStrictEqual([]);
});
