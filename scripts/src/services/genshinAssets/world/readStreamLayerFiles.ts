import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";
import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";

import { parseFileIndex } from "#src/services/genshinAssets/world/parseFileIndex";
import { readFileIndex } from "#src/services/genshinAssets/world/readFileIndex";
import { readHeldSceneTagIds } from "#src/services/genshinAssets/world/readHeldSceneTagIds";
import { readStreamRecords } from "#src/services/genshinAssets/world/readStreamRecords";

// The file of every layer a world's streams load in the state a player first finds it, each once
export const readStreamLayerFiles = async (
  worldDirectory: string,
  { streams }: Pick<WorldOptions, "streams">,
): Promise<AssetFile[]> => {
  const heldSceneTagIds = readHeldSceneTagIds();
  const [fileIndex, ...streamRecords] = await Promise.all([
    readFileIndex(),
    ...streams.map((stream) => readStreamRecords(worldDirectory, stream, heldSceneTagIds)),
  ]);
  const pathHashes = streamRecords
    .flat()
    .flatMap(({ isLayer, placement }) => (isLayer && placement.pathHash ? [placement.pathHash] : []));
  return [...parseFileIndex(fileIndex, new Set(pathHashes)).values()];
};
