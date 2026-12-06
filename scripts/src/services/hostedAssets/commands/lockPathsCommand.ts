import type { SubCommandsDef } from "citty";

import { getHostedAssetLockPaths } from "#src/services/hostedAssets/getHostedAssetLockPaths";
import { defineCommand } from "citty";

export const lockPathsCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description: "Print the repository path of every records product's committed lock, one per line",
    name: "lock-paths",
  },
  run: () => {
    console.log(getHostedAssetLockPaths().join("\n"));
  },
});
