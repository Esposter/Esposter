import type { SubCommandsDef } from "citty";

import { publishReliefs } from "#src/services/genshinAssets/relief/publishReliefs";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";

export const reliefsCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Draw every region's land as the open map shows it, from the ground the world lays, and publish the pictures; run after a ground's publish",
    name: "reliefs",
  },
  run: async ({ args }) => {
    console.log(await publishReliefs({ isDryRun: args["dry-run"] }));
  },
});
