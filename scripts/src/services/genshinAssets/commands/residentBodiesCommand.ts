import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildResidentBodies } from "#src/services/genshinAssets/residents/buildResidentBodies";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const residentBodiesCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Publish each resident's body type, joined from the community dump's NPC table to the residents the regions' data places",
    name: "resident-bodies",
  },
  run: async ({ args }) => {
    const { notes, objects } = await buildResidentBodies();
    for (const note of notes) console.log(note);
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: { indexes: {}, objects },
        scopes: [GameDataset.Residents],
      }),
    );
  },
});
