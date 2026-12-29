import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildGrades } from "#src/services/genshinAssets/grades/buildGrades";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const gradesCommand: SubCommandsDef[string] = defineCommand({
  args: { ...dryRunArgs },
  meta: {
    description:
      "Fit the grading table of each environment profile a sky of the world is shown through, and publish them to the game data",
    name: "grades",
  },
  run: async ({ args }) => {
    const { notes, publication } = await buildGrades();
    for (const note of notes) console.log(note);
    console.log(await publishGameDataStep({ isDryRun: args["dry-run"], publication, scopes: [GameDataset.Grades] }));
  },
});
