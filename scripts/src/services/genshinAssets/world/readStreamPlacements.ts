import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";
import type { WorldStream } from "#src/models/genshinAssets/world/WorldStream";

import { getIndexStreamName } from "#src/services/genshinAssets/world/getIndexStreamName";
import { readPlacementValues } from "#src/services/genshinAssets/world/readPlacementValues";
import { readStreamRecords } from "#src/services/genshinAssets/world/readStreamRecords";

// Every placement one of a world's StreamGen streams lays out while the scene tags given hold, with the values it sets
// Over its prefab's materials, read from what `extract` wrote into the folder given
export const readStreamPlacements = async (
  worldDirectory: string,
  stream: Pick<WorldStream, "blob" | "index">,
  heldSceneTagIds: ReadonlySet<number>,
): Promise<WorldPlacement[]> => {
  const [records, getValues] = await Promise.all([
    readStreamRecords(worldDirectory, stream, heldSceneTagIds),
    readPlacementValues(worldDirectory, getIndexStreamName(stream.index.name)),
  ]);
  return records.flatMap(({ isLayer, placement }) => {
    if (isLayer) return [];
    const values = getValues(placement);
    return [values.length > 0 ? { ...placement, values } : placement];
  });
};
