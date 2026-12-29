import type { StreamingRecord } from "#src/models/genshinAssets/world/StreamingRecord";
import type { WorldStream } from "#src/models/genshinAssets/world/WorldStream";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { toStreamRecords } from "#src/services/genshinAssets/world/toStreamRecords";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Every record one of a world's StreamGen streams holds while the scene tags given hold, read from the blob and index
// That `extract` wrote into the folder given
export const readStreamRecords = async (
  worldDirectory: string,
  { blob, index }: Pick<WorldStream, "blob" | "index">,
  heldSceneTagIds: ReadonlySet<number>,
): Promise<StreamingRecord[]> => {
  const [blobBytes, indexBytes] = await Promise.all([
    readFile(join(worldDirectory, AssetType.MiHoYoBinData, `${blob.name}.dat`)),
    readFile(join(worldDirectory, AssetType.MonoBehaviour, `${index.name}.dat`)),
  ]);
  return toStreamRecords(blobBytes, indexBytes, heldSceneTagIds);
};
