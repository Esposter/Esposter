import { getVitestBrowserConfiguration, getVuePlugins } from "@esposter/configuration";
import { defineConfig } from "vitest/config";

// The browser suite, apart from the default one so an ordinary run never starts a browser. It holds the hydration checks
// that need a real DOM, such as the server build's markup mounted over by the Vapor client build
const { browser } = getVitestBrowserConfiguration({ height: 1080, width: 1920 });
export default defineConfig({
  plugins: getVuePlugins({ vapor: true }),
  test: { browser, include: ["**/*.browser.test.ts"] },
});
