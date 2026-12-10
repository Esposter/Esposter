import type { HostedAssetPreloadSet } from "hosted-assets";

import { CHARACTER_PACKS_FOLDER } from "#src/services/character/constants";
import { getCharacterPackDownloadFiles } from "#src/services/character/getCharacterPackDownloadFiles";
import { readCharacterPackIndex } from "#src/services/character/readCharacterPackIndex";
import { getAbsoluteGameDataBaseUrl } from "#src/services/data/getAbsoluteGameDataBaseUrl";

// The files of every published character pack, and the scope their cache entries are kept under.
// A successful preload evicts the stale entries of that scope.
export const readCharacterPackPreloadSet = async (gameDataBaseUrl: string): Promise<HostedAssetPreloadSet> => {
  const index = await readCharacterPackIndex(gameDataBaseUrl);
  const absoluteGameDataBaseUrl = getAbsoluteGameDataBaseUrl(gameDataBaseUrl);
  return {
    files: getCharacterPackDownloadFiles(index, absoluteGameDataBaseUrl),
    scopePrefixes: [`${absoluteGameDataBaseUrl}/${CHARACTER_PACKS_FOLDER}/`],
  };
};
