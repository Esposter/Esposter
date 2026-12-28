import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";

// One part of a module group: the world's 32-bit id of the prefab it is, and its place in the group
export interface ModulePart {
  place: WorldPlace;
  prefabId: number;
}
