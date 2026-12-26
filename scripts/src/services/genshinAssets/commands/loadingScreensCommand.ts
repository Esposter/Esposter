import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildLoadingScreens } from "#src/services/genshinAssets/loadingScreens/buildLoadingScreens";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const loadingScreensCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Publish the loading screens a jump passes through to the game data: each area's emblem, traced, and its tips, with their words in every language",
    name: "loading-screens",
  },
  run: async ({ args }) => {
    const { notes, objects } = await buildLoadingScreens();
    for (const note of notes) console.log(note);
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: { indexes: {}, objects },
        scopes: [GameDataset.LoadingScreens, GameDataset.LoadingTipText],
      }),
    );
  },
});
