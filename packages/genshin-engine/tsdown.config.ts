import type { UserConfig } from "tsdown";

import { getTsdownConfiguration } from "@esposter/configuration";
import { mergeConfig } from "tsdown";

// `pure` is the helpers a Node script reads with no three.js loaded at all. `worker` is the generators a worker runs
// Alone, so a worker importing it loads none of the renderer the package's own entry reaches
const tsdownConfiguration: UserConfig = mergeConfig(getTsdownConfiguration(), {
  entry: { index: "src/index.ts", pure: "src/pure.ts", worker: "src/worker.ts" },
});

export default tsdownConfiguration;
