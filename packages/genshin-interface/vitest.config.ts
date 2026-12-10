import { getVitestConfiguration, getVuePlugins } from "@esposter/configuration";
import { mergeConfig } from "vitest/config";

// The Vue plugin is here for the benchmark, which mounts a component in the unit run
export default mergeConfig(getVitestConfiguration(import.meta.dirname), { plugins: getVuePlugins({ vapor: true }) });
