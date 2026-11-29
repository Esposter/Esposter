import { GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { readAssetsMatching } from "#src/services/genshinAssets/shared/readAssetsMatching";

// The blocks holding every asset whose name matches, from the asset index, each relative to the blocks folder
export const readAssetBlocks = async (namePattern: string): Promise<string[]> => {
  const assets = await readAssetsMatching(new RegExp(namePattern, "u"), GENSHIN_ANIMESTUDIO_OPTIONS);
  return [...new Set(assets.map(({ block }) => block))].toSorted();
};
