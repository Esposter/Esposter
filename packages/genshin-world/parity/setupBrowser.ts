import type { App } from "vue";

import { NuxtImgStub } from "#parity/NuxtImgStub";
import { NuxtTimeStub } from "#parity/NuxtTimeStub";
import { recordConsoleWarnings } from "genshin-interface";
import { aroundEach, expect } from "vitest";
import { config } from "vitest-browser-vue";

// The app registers NuxtImg and NuxtTime globally, so the suites do too. A stub in `global.stubs` is applied to the
// Virtual-DOM vnodes test-utils builds, which a Vapor child never is, so a Vapor child would resolve to no component
const nuxtComponents = {
  install(app: App) {
    app.component("NuxtImg", NuxtImgStub);
    app.component("NuxtTime", NuxtTimeStub);
  },
};
config.global.plugins = [...(config.global.plugins ?? []), nuxtComponents];
// A browser test whose body logs a Vue warning fails by name, as a visual case does for its fixture
aroundEach(async (runTest) => {
  const messages = await recordConsoleWarnings(runTest);

  /* oxlint-disable-next-line vitest/no-standalone-expect -- runtime: aroundEach is a hook, and its expect fails the
     test it wraps */
  expect(
    messages.filter((message) => message.startsWith("[Vue warn]")),
    "the console logged a Vue warning while the test ran",
  ).toStrictEqual([]);
});
