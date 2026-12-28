import type { WorldStreamPrefab } from "#src/models/genshinAssets/world/WorldStreamPrefab";
import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

// One StreamGen blob of the world's, by its block and the name AnimeStudio exports it under (its path's PathHashLast in
// Hex), with the index of its chunks by block and name, each prefab its placements lay out, and the id of the prefab
// That is the region's water surface where the stream places it
export interface WorldStream {
  blob: Pick<IndexedAsset, "block" | "name">;
  index: Pick<IndexedAsset, "block" | "name">;
  prefabs: WorldStreamPrefab[];
  waterPrefabId?: number;
}
