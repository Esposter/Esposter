import type { FamilyTexture } from "#src/models/genshinAssets/palette/FamilyTexture";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { matchFamilyTextures } from "#src/services/genshinAssets/palette/matchFamilyTextures";
import { readFamilyTint } from "#src/services/genshinAssets/palette/readFamilyTint";
import { join } from "node:path";

// The families' diffuse textures, each with the tint of the material its family is named after, in the folder's own
// Order, whatever order the families are listed in, since the clusters their texels are grouped into are seeded in it
export const readFamilyTextures = async (
  assetDirectory: string,
  fileNames: readonly string[],
  families: readonly string[],
): Promise<FamilyTexture[]> => {
  const fileNameTintMap = new Map(
    (
      await Promise.all(
        families.map(async (family) => {
          const getTint = await readFamilyTint(join(assetDirectory, AssetType.Material), family);
          return matchFamilyTextures(fileNames, [family]).map((fileName) => [fileName, getTint] as const);
        }),
      )
    ).flat(),
  );
  return matchFamilyTextures(fileNames, families).map((fileName) => ({
    getTint: fileNameTintMap.get(fileName),
    path: join(assetDirectory, AssetType.Texture2D, fileName),
  }));
};
