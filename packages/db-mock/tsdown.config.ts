import type { UserConfig } from "tsdown";

import { getTsdownConfigurationNode } from "@esposter/configuration";
import { mergeConfig } from "tsdown";

// `cloudflare-workers` is the stand-in the test runners alias `cloudflare:workers` to. It is its own entry so a suite
// Importing the module the Workers runtime provides loads only `env` and `DurableObject`, not the barrel, whose
// `createMockDatabase` loads Miniflare: every web test file reaches `cloudflare:workers` through the shared setup file,
// And most of them never open a database.
// `workers` is the Workers test doubles, which are typed by the Workers globals and so stay out of the barrel. The
// Entry names their folder, and the build leaves out what a subpath entry names, so the barrel never lists them.
// `cache` is the in-memory Cache Storage two packages' suites share. It is its own entry because the barrel's
// `createMockDatabase` loads Miniflare and `@esposter/db-schema` into any suite that imports it, and that suite would
// Then be held to the Miniflare clock rule. The entry names its file, so the barrel never lists it.
// `vitest` is the suite fixtures, which register Vitest hooks. It is its own entry because the barrel reaches the
// Dev seed and the Nitro config, which run outside Vitest. The entry names its folder, so the barrel never lists it.
// `global-setup` is the Vitest global setup that builds the migrated template once, before any worker starts. It is a
// Default export, which Vitest reads from a global setup module, so it is its own entry rather than in the barrel.
const tsdownConfiguration: UserConfig = mergeConfig(getTsdownConfigurationNode(), {
  entry: {
    cache: "src/services/createMockCache.ts",
    "cloudflare-workers": "src/models/cloudflareWorkers.ts",
    "global-setup": "src/globalSetup.ts",
    index: "src/index.ts",
    vitest: "src/vitest/index.ts",
    workers: "src/workers/index.ts",
  },
});

export default tsdownConfiguration;
