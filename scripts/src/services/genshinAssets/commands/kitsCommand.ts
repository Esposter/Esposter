import type { SubCommandsDef } from "citty";

import { publishGameDataStep } from "#src/services/gameData/publishGameDataStep";
import { buildKitPublication } from "#src/services/genshinAssets/kits/buildKitPublication";
import { compareKits } from "#src/services/genshinAssets/kits/compareKits";
import { GCSIM_CACHE_DIRECTORY, GCSIM_TAG, WIKI_CACHE_DIRECTORY } from "#src/services/genshinAssets/kits/constants";
import { readKitInputs } from "#src/services/genshinAssets/kits/readKitInputs";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { defineCommand } from "citty";
import { GameDataset } from "genshin-world/definitions";

export const kitsCommand: SubCommandsDef[string] = defineCommand({
  args: {
    ...dryRunArgs,
    compare: {
      description: "Build every kit's published record, seed each overlay with what its sources lack, and report",
      type: "boolean",
    },
    gcsim: {
      default: GCSIM_CACHE_DIRECTORY,
      description: `A clone of gcsim at ${GCSIM_TAG}, cloned there if absent`,
      type: "string",
    },
    only: {
      description:
        "Comma-separated avatar ids: the kits --compare reads, every published kit's by default, or the kits a publish may change or add",
      type: "string",
    },
    "wiki-cache": {
      default: WIKI_CACHE_DIRECTORY,
      description: "Where the wiki's answers are kept, each fetched there if absent",
      type: "string",
    },
  },
  meta: {
    description: `Publish every kit's record and its sources from gcsim ${GCSIM_TAG}, the wiki and the tables`,
    name: "kits",
  },
  run: async ({ args }) => {
    const characterIds = args.only === undefined ? undefined : parseNumbers(args.only, "only");
    if (args.compare) {
      const inputs = await readKitInputs({
        characterIds,
        gcsimDirectory: args.gcsim,
        wikiCacheDirectory: args["wiki-cache"],
      });
      for (const line of await compareKits(inputs)) console.log(line);
      return;
    }
    // The publish replaces the whole `kits` index, so it builds every published kit and the named ones, a named kit yet
    // To be published among them, and only the named ones may change
    const inputs = await readKitInputs({
      characterIds,
      gcsimDirectory: args.gcsim,
      isEveryPublishedKitRead: true,
      wikiCacheDirectory: args["wiki-cache"],
    });
    console.log(
      await publishGameDataStep({
        isDryRun: args["dry-run"],
        publication: await buildKitPublication(inputs, characterIds),
        scopes: [GameDataset.Kits, GameDataset.KitSources],
      }),
    );
  },
});
