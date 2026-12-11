import { getVitestConfiguration, getVuePlugins } from "@esposter/configuration";
import { mergeConfig } from "vitest/config";

export default mergeConfig(getVitestConfiguration(import.meta.dirname), {
  plugins: getVuePlugins({ vapor: true }),
  test: { setupFiles: ["./vitest.setup.ts"] },
});
