import type { App } from "vue";

import { NuxtImgStub } from "#parity/NuxtImgStub";
import { NuxtTimeStub } from "#parity/NuxtTimeStub";
import { recordConsoleWarnings } from "genshin-interface";
import { aroundEach, expect } from "vitest";
import { config } from "vitest-browser-vue";
import { vaporInteropPlugin } from "vue";

// The app registers NuxtImg and NuxtTime globally, so the suites do too. A stub in `global.stubs` is applied to the
// Virtual-DOM vnodes test-utils builds, which a Vapor child never is, so a Vapor child would resolve to no component
const nuxtComponents = {
  install(app: App) {
    app.component("NuxtImg", NuxtImgStub);
    app.component("NuxtTime", NuxtTimeStub);
  },
};
// A Vapor tree mounts through the virtual DOM's wrapper only with interop installed, and a stub below is a
// Virtual-DOM component that a Vapor child builds through it
config.global.plugins = [...(config.global.plugins ?? []), vaporInteropPlugin, nuxtComponents];
// Pinia reads `this.$id` in every action it wraps, and Vize compiles a template's call of a store action to read it
// Off the dev setup-state proxy, which warns for any key it does not hold. The warning names no defect of ours, and
// No other one is let through
// @TODO: https://github.com/ubugeeei-prod/vize/issues/14720 — drop this filter once a handler
// Reads the binding from `$setup`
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
