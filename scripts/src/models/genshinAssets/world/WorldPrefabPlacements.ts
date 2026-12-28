import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";
import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";

// Every place the world sets one prefab down
export interface WorldPrefabPlacements {
  places: WorldPlace[];
  prefab: AssetRoot;
}
