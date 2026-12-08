import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildHomeAreas } from "#src/services/genshinAssets/home/buildHomeAreas";
import { buildHomeEvents } from "#src/services/genshinAssets/home/buildHomeEvents";
import { buildHomeFurnishings } from "#src/services/genshinAssets/home/buildHomeFurnishings";
import { buildHomeGardens } from "#src/services/genshinAssets/home/buildHomeGardens";
import { buildHomePonds } from "#src/services/genshinAssets/home/buildHomePonds";
import { buildHomeRules } from "#src/services/genshinAssets/home/buildHomeRules";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const homeCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Publish the Serenitea Pot's furnishing blueprints, the diagrams that open them, the Trust and Adeptal Energy ranks, the garden's fields and plants, the companions' favoured furnishing sets with their rewards, the load each realm area holds and each furnishing takes, and the fish each pond holds, from the dump to the game data",
    name: "home",
  },
  run: async ({ args }) => {
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: {
          indexes: {},
          objects: {
            ...buildHomeRules(),
            ...buildHomeGardens(),
            ...buildHomeAreas(),
            ...buildHomeEvents(),
            ...buildHomeFurnishings(),
            ...buildHomePonds(),
          },
        },
        scopes: [GameDataset.Home],
      }),
    );
  },
});
