import type { AssetRoot } from "#src/models/genshinAssets/shared/AssetRoot";
import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";

// A prefab a stream's placements lay out, by the world's 32-bit id the placements draw it by. A placement of a module
// Group lays out several, each of them one of the group's parts at its place in the group
export interface WorldStreamPrefab {
  part?: undefined | WorldPlace;
  prefab: AssetRoot;
  prefabId: number;
}
