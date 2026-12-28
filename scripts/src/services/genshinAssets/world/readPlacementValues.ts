import type { PlacementValues } from "#src/models/genshinAssets/world/PlacementValues";
import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { STREAM_TEMPLATES_SUFFIX, STREAM_VARIANTS_SUFFIX } from "#src/services/genshinAssets/world/constants";
import { parsePlacementTemplates } from "#src/services/genshinAssets/world/parsePlacementTemplates";
import { parsePlacementVariants } from "#src/services/genshinAssets/world/parsePlacementVariants";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// The values each of a stream's placements sets over its prefab's materials, by the placement's instance, from the
// Tables `exportStreamTables` wrote into the folder given. A stream with no tables sets none
export const readPlacementValues = async (
  worldDirectory: string,
  streamName: string,
): Promise<(placement: Pick<WorldPlacement, "instanceId" | "prefabId">) => PlacementValues[]> => {
  const getTablePath = (suffix: string): string =>
    join(worldDirectory, AssetType.MonoBehaviour, `${streamName}${suffix}.dat`);
  const variantsPath = getTablePath(STREAM_VARIANTS_SUFFIX);
  if (!existsSync(variantsPath)) return () => [];
  const [variantsBytes, templatesBytes] = await Promise.all([
    readFile(variantsPath),
    readFile(getTablePath(STREAM_TEMPLATES_SUFFIX)),
  ]);
  const variants = parsePlacementVariants(variantsBytes);
  const templates = parsePlacementTemplates(templatesBytes);
  return ({ instanceId, prefabId }) => templates.get(prefabId)?.[variants.get(instanceId) ?? -1] ?? [];
};
