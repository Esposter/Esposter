import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readHeldSceneTagIds } from "#src/services/genshinAssets/world/readHeldSceneTagIds";
import { readStreamPlacements } from "#src/services/genshinAssets/world/readStreamPlacements";
import { readWorldOptions } from "#src/services/genshinAssets/world/readWorldOptions";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The height in the game's axes of a part of the open world's water surface: where the stream naming its water's
// Prefab places it, read from the blob and index `extract` wrote
export const readWorldWaterLevel = async (component: DerivedAssetComponent): Promise<number> => {
  const stream = (await readWorldOptions(component))?.streams.find(({ waterPrefabId }) => waterPrefabId !== undefined);
  if (!stream) throw new InvalidOperationError(Operation.Read, component, "names no stream placing its water");
  const placements = await readStreamPlacements(getComponentDirectory(component).world, stream, readHeldSceneTagIds());
  const water = placements.find(({ prefabId }) => prefabId === stream.waterPrefabId);
  if (!water) throw new InvalidOperationError(Operation.Read, stream.blob.name, "places no water");
  return water.position[1];
};
