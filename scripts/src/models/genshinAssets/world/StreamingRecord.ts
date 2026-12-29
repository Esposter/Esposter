import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";

// One record of a stream's chunk: an object it sets down at a place of its own, or a whole layer of a scene it loads,
// Whose file holds its objects where they stand and whose record carries no position
export interface StreamingRecord {
  isLayer: boolean;
  placement: WorldPlacement;
}
