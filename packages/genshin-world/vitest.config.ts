import type { ViteUserConfig } from "vitest/config";

import { screenNamesPlugin } from "#parity/screenNamesPlugin";
import { getVitestConfiguration, getVuePlugins } from "@esposter/configuration";

// Every suite reads the hosted game data through the mirror's fetch route
const vitestConfiguration: ViteUserConfig = getVitestConfiguration(import.meta.dirname, {
  setupFiles: ["./scripts/gameData/mirror/setupGameDataFetch.ts"],
});
// The parity page's screen names, which its test reads as the page does, and the SFC pipeline for the interface
// Package's components, which the tests reach through its source export
const vitestConfigurationWithPlugins: ViteUserConfig = {
  ...vitestConfiguration,
  plugins: [screenNamesPlugin, ...getVuePlugins({ vapor: true })],
};

export default vitestConfigurationWithPlugins;
