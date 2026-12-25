import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { GROUP_BY_TYPE } from "#src/services/genshinAssets/blocks/constants";
import {
  GENSHIN_ANIMESTUDIO_OPTIONS,
  INSTALLED_BLOCKS_DIRECTORY,
  TERRAIN_BASE_MAP_SUFFIX,
} from "#src/services/genshinAssets/shared/constants";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readAssetBlocks } from "#src/services/genshinAssets/shared/readAssetBlocks";
import { runAnimeStudio } from "#src/services/recreation/animeStudio/runAnimeStudio";
import { existsSync } from "node:fs";
import { join } from "node:path";

// The base maps of a component's terrain tiles, exported beside its other textures by the tiles' names, but for those
// Already there. No pointer the extraction follows reaches one, so a fit reading them asks for them here
export const exportTerrainBaseMaps = async (
  component: DerivedAssetComponent,
  tileNames: readonly string[],
): Promise<void> => {
  const { assets } = getComponentDirectory(component);
  const missingNames = tileNames
    .map((name) => `${name}${TERRAIN_BASE_MAP_SUFFIX}`)
    .filter((name) => !existsSync(join(assets, AssetType.Texture2D, `${name}.png`)));
  if (missingNames.length === 0) return;
  const namePattern = `^(${missingNames.map((name) => RegExp.escape(name)).join("|")})$`;
  for (const block of await readAssetBlocks(namePattern))
    runAnimeStudio(
      [
        join(INSTALLED_BLOCKS_DIRECTORY, block),
        assets,
        "--names",
        namePattern,
        "--types",
        AssetType.Texture2D,
        ...GROUP_BY_TYPE,
      ],
      GENSHIN_ANIMESTUDIO_OPTIONS,
    );
};
