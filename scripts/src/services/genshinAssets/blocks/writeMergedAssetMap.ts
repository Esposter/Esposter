import type { AssetMapShard } from "#src/models/genshinAssets/shared/AssetMapShard";

import { mergeAssetMapLines } from "#src/services/genshinAssets/blocks/mergeAssetMapLines";
import { readFileLines } from "#src/services/genshinAssets/blocks/readFileLines";
import { writePartialThenMove } from "@esposter/shared-node/cache";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";

// Writes the asset maps of the shards as one, a line at a time: each shard's file read as lines, the merged lines
// Written as they come, waiting on the output's drain so the map is never held whole
export const writeMergedAssetMap = async (shards: AssetMapShard[], outputPath: string): Promise<void> => {
  await writePartialThenMove(outputPath, async (partialPath) => {
    const lines = mergeAssetMapLines(shards.map(({ path, root }) => ({ lines: readFileLines(path), root })));
    await pipeline(
      async function* () {
        for await (const line of lines) yield `${line}\n`;
      },
      createWriteStream(partialPath, "utf8"),
    );
  });
};
