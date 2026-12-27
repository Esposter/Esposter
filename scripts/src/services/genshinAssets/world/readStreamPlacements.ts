import type { ExcelClientSceneTagRow } from "#src/models/genshinAssets/world/ExcelClientSceneTagRow";
import type { ExcelSceneTagRow } from "#src/models/genshinAssets/world/ExcelSceneTagRow";
import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";
import type { WorldStream } from "#src/models/genshinAssets/world/WorldStream";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { toHeldSceneTagIds } from "#src/services/genshinAssets/world/toHeldSceneTagIds";
import { toStreamPlacements } from "#src/services/genshinAssets/world/toStreamPlacements";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Every placement one of a world's StreamGen streams lays out in the world as a player first finds it, read from the
// Blob and index that `extract` wrote into the folder given
export const readStreamPlacements = async (
  worldDirectory: string,
  { blob, index }: Pick<WorldStream, "blob" | "index">,
): Promise<WorldPlacement[]> => {
  const [blobBytes, indexBytes] = await Promise.all([
    readFile(join(worldDirectory, AssetType.MiHoYoBinData, `${blob.name}.dat`)),
    readFile(join(worldDirectory, AssetType.MonoBehaviour, `${index.name}.dat`)),
  ]);
  const heldSceneTagIds = toHeldSceneTagIds(
    readExcelTable<ExcelSceneTagRow>("SceneTagConfigData"),
    readExcelTable<ExcelClientSceneTagRow>("ClientSceneTagConfigData"),
  );
  return toStreamPlacements(blobBytes, indexBytes, heldSceneTagIds);
};
