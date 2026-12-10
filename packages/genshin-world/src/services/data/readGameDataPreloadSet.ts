import type { HostedAssetPreloadSet } from "hosted-assets";

import { readCharacterPackPreloadSet } from "#src/services/character/readCharacterPackPreloadSet";
import { gameDataLock } from "#src/services/data/gameDataLock";
import { getAbsoluteGameDataBaseUrl } from "#src/services/data/getAbsoluteGameDataBaseUrl";
import { getHostedAssetPreloadSet } from "hosted-assets";

// Everything the opening preloads from the origin: each object the game data lock names under its hosted url, once.
// The character packs follow it.
export const readGameDataPreloadSet = async (gameDataBaseUrl: string): Promise<HostedAssetPreloadSet> => {
  const lockPreloadSet = getHostedAssetPreloadSet(getAbsoluteGameDataBaseUrl(gameDataBaseUrl), [
    ...Object.values(gameDataLock.objects),
    ...Object.values(gameDataLock.indexes),
  ]);
  const characterPackPreloadSet = await readCharacterPackPreloadSet(gameDataBaseUrl);
  const files = new Map([...lockPreloadSet.files, ...characterPackPreloadSet.files].map((file) => [file.url, file]));
  return {
    files: [...files.values()],
    scopePrefixes: [...lockPreloadSet.scopePrefixes, ...characterPackPreloadSet.scopePrefixes],
  };
};
