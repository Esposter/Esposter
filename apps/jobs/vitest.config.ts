import type { ViteUserConfig } from "vitest/config";

import { getVitestConfiguration } from "@esposter/configuration";

const vitestConfiguration: ViteUserConfig = getVitestConfiguration(import.meta.dirname, {
  setupFiles: ["./src/test/setup.ts"],
});

const jobsVitestConfiguration: ViteUserConfig = {
  ...vitestConfiguration,
  resolve: { ...vitestConfiguration.resolve, alias: { "cloudflare:workers": "@esposter/db-mock/cloudflare-workers" } },
};

export default jobsVitestConfiguration;
