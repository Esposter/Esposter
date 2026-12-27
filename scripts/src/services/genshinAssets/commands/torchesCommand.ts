import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildKresnikTorchPlaces } from "#src/services/genshinAssets/torches/buildKresnikTorchPlaces";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const torchesCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description: "Publish each region's Kresnik's Torches, placed from the official map's points, to the game data",
    name: "torches",
  },
  run: async ({ args }) => {
    const { notes, objects } = await buildKresnikTorchPlaces();
    console.log(notes.join("\n"));
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: { indexes: {}, objects },
        scopes: [GameDataset.KresnikTorchPlaces],
      }),
    );
  },
});
