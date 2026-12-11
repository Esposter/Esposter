import { getVitestConfiguration, getVuePlugins } from "@esposter/configuration";
import { join } from "node:path";
import { mergeConfig } from "vitest/config";

export default mergeConfig(
  getVitestConfiguration(import.meta.dirname, {
    environment: "happy-dom",
    setupFiles: ["./src/test/setupCanvas.ts", "./src/test/setupVaporInterop.ts"],
  }),
  {
    plugins: getVuePlugins({ vapor: true }),
    resolve: {
      alias: {
        // Use the pre-built ESM bundle so phaser3spectorjs (a WebGL inspector referenced
        // At init time in the source entry) is not required during tests.
        // Absolute path bypasses Vite 8 strict package exports field check.
        phaser: join(import.meta.dirname, "node_modules/phaser/dist/phaser.esm.js"),
      },
    },
  },
);
