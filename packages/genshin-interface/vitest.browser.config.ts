import { getVitestBrowserConfiguration, getVuePlugins } from "@esposter/configuration";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { defaultClientConditions } from "vite";
import { defineConfig } from "vitest/config";

const { browser, define } = getVitestBrowserConfiguration({ height: 1080, width: 1920 });
// The browser suite, apart from the default one so an ordinary run never starts a browser: every component drawn on a
// Game screen in the machine's own Edge at the game's 1080 pixels high, where a unit is a pixel, each image kept
// Beside its component as a test is
export default defineConfig({
  define,
  plugins: getVuePlugins({ vapor: true }),
  resolve: { conditions: [SOURCE_CONDITION, ...defaultClientConditions] },
  test: { browser, include: ["src/**/*.visual.ts", "src/**/*.browser.test.ts"] },
});
