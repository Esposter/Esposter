import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";
import type { WorldStream } from "#src/models/genshinAssets/world/WorldStream";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { getIndexStreamName } from "#src/services/genshinAssets/world/getIndexStreamName";
import { readPlacementValues } from "#src/services/genshinAssets/world/readPlacementValues";
import { toStreamPlacements } from "#src/services/genshinAssets/world/toStreamPlacements";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Every placement one of a world's StreamGen streams lays out while the scene tags given hold, with the values it sets
// Over its prefab's materials, read from the blob and
// Index that `extract` wrote into the folder given
export const readStreamPlacements = async (
  worldDirectory: string,
  { blob, index }: Pick<WorldStream, "blob" | "index">,
  heldSceneTagIds: ReadonlySet<number>,
): Promise<WorldPlacement[]> => {
  const [blobBytes, indexBytes, getValues] = await Promise.all([
    readFile(join(worldDirectory, AssetType.MiHoYoBinData, `${blob.name}.dat`)),
    readFile(join(worldDirectory, AssetType.MonoBehaviour, `${index.name}.dat`)),
    readPlacementValues(worldDirectory, getIndexStreamName(index.name)),
  ]);
  return toStreamPlacements(blobBytes, indexBytes, heldSceneTagIds).map((placement) => {
    const values = getValues(placement);
    return values.length > 0 ? { ...placement, values } : placement;
  });
};
