import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildMondstadtReputation } from "#src/services/genshinAssets/reputation/buildMondstadtReputation";
import { buildReputationFunctions } from "#src/services/genshinAssets/reputation/buildReputationFunctions";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const reputationCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Publish Mondstadt's Reputation from the dump to the game data: its levels and rewards, its requests, its Reputation quests, its exploration thresholds and its weekly bounties, and the names of its functions",
    name: "reputation",
  },
  run: async ({ args }) => {
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: { indexes: {}, objects: { ...buildMondstadtReputation(), ...buildReputationFunctions() } },
        scopes: [GameDataset.Reputation],
      }),
    );
  },
});
