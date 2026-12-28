import type { WorldStream } from "#src/models/genshinAssets/world/WorldStream";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportNamedRaw } from "#src/services/genshinAssets/world/exportNamedRaw";
import { exportStreamTables } from "#src/services/genshinAssets/world/exportStreamTables";
import { getIndexStreamName } from "#src/services/genshinAssets/world/getIndexStreamName";

// Each StreamGen blob, its index and its tables of the streams, raw into the component's world folder, where the
// Placements are read from them (`readWorldPlacements`)
export const exportWorldStreams = async (streams: readonly WorldStream[], directory: string): Promise<void> => {
  for (const { blob, index } of streams) {
    exportNamedRaw(blob.block, AssetType.MiHoYoBinData, [blob.name], directory);
    exportNamedRaw(index.block, AssetType.MonoBehaviour, [index.name], directory);
  }
  await exportStreamTables(
    streams.map(({ index }) => getIndexStreamName(index.name)),
    directory,
  );
};
