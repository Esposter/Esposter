import { regionDataPlugin } from "#parity/regionDataPlugin";
import { screenNamesPlugin } from "#parity/screenNamesPlugin";
import { gameDataMirrorPlugin } from "#scripts/gameData/mirror/gameDataMirrorPlugin";
import { tresCustomElements } from "#scripts/tres/tresCustomElements";
import { dynamicJsonImportPlugin, getVitestBrowserConfiguration, getVuePlugins } from "@esposter/configuration";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { APPROVE_ENVIRONMENT_VARIABLE } from "genshin-interface/constants";
import { defaultClientConditions } from "vite";
import { defineConfig } from "vitest/config";

// `genshin:parity approve` sets its variable, so its one-screen update compares exactly as the suite's own update does
const { browser, define } = getVitestBrowserConfiguration(
  { height: 720, width: 1280 },
  { updateEnvironmentVariable: APPROVE_ENVIRONMENT_VARIABLE },
);
// The browser suite, apart from the default one so an ordinary run never starts a browser: every interface screen
// Drawn in the machine's own Edge at 720 pixels high, each image kept beside its component as a test is, and the tests
// Of what only a browser runs
export default defineConfig({
  define,
  plugins: [
    ...getVuePlugins({ customElements: tresCustomElements }),
    dynamicJsonImportPlugin,
    gameDataMirrorPlugin,
    regionDataPlugin,
    screenNamesPlugin,
  ],
  // Its siblings from their source, as the page reads them
  resolve: { conditions: [SOURCE_CONDITION, ...defaultClientConditions] },
  test: {
    browser,
    // The visual suite, and the screens' behaviour where only a browser runs it: the Web Animations and CSS
    // Transitions an opening hands its screens on with
    include: ["parity/*.visual.ts", "src/**/*.browser.test.ts"],
    // The files share one machine's GPU and CPU, and a capture waits for a stable frame, so a file run beside another
    // Misses its capture's window: the files run one at a time
    fileParallelism: false,
    // Each browser test and suite mounts with the app's global components registered, as the app registers them
    setupFiles: ["./parity/setupBrowser.ts"],
  },
});
