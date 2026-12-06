import type { ViteUserConfig } from "vitest/config";

import { getVitestBrowserConfiguration } from "@esposter/configuration";
import { defineConfig } from "vitest/config";

// The frame's own document, drawn at a desktop viewport with no Nuxt. The browser suite's convention is the testing
// Skill's test-environment page
const vitestBrowserConfiguration: ViteUserConfig = defineConfig({
  test: {
    browser: getVitestBrowserConfiguration({ height: 900, width: 1440 }).browser,
    include: ["src/**/*.browser.test.ts"],
  },
});

export default vitestBrowserConfiguration;
