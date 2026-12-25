import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { toRegionCityIds } from "#src/services/genshinAssets/leyLine/toRegionCityIds";
import { readCityRegionMap } from "#src/services/genshinAssets/shared/readCityRegionMap";
import { buildStatueLevels } from "#src/services/genshinAssets/statues/buildStatueLevels";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const statuesCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Publish each region's Statue of The Seven levels (the Oculi each takes, its rewards and stamina) from the dump to the game data",
    name: "statues",
  },
  run: async ({ args }) => {
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: { indexes: {}, objects: buildStatueLevels(toRegionCityIds(await readCityRegionMap())) },
        scopes: [GameDataset.StatueLevels],
      }),
    );
  },
});
