import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportIndexedAssets } from "#src/services/genshinAssets/blocks/exportIndexedAssets";
import { FAR_MODEL_SUFFIX } from "#src/services/genshinAssets/farModels/constants";
import { getFarModelDirectory } from "#src/services/genshinAssets/farModels/getFarModelDirectory";
import { GENSHIN_ANIMESTUDIO_OPTIONS, LAYOUT_ASSET_TYPES } from "#src/services/genshinAssets/shared/constants";
import { exportBlocksBySource } from "#src/services/genshinAssets/shared/exportBlocksBySource";
import { STREAM_INDEX_SUFFIX } from "#src/services/genshinAssets/world/constants";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

// The far models of a world's streamed areas exported beside its streams: the one mesh the game draws each area as from
// Afar, with every field, and the layout its root stands in. An area the index names no far model of has none, and a
// World with none still has the folder, which says it was looked for
export const exportFarModels = async ({ streams }: WorldOptions, worldDirectory: string): Promise<void> => {
  const { layout, models } = getFarModelDirectory(worldDirectory);
  await mkdir(join(models, AssetType.Mesh), { recursive: true });
  const names = new Set(
    streams.map(({ index }) => `${index.name.replace(STREAM_INDEX_SUFFIX, "")}${FAR_MODEL_SUFFIX}`),
  );
  const assets = await readIndexedAssets(
    ({ name, type }) => type === AssetType.Mesh && names.has(name),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  if (assets.length === 0) return;
  exportIndexedAssets(assets, [AssetType.Mesh], models, AnimeStudioExportType.Json);
  await exportBlocksBySource(
    assets.map(({ block }) => block),
    LAYOUT_ASSET_TYPES,
    AnimeStudioExportType.Json,
    layout,
  );
};
