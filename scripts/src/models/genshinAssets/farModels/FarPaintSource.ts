import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { AssetPlacement } from "#src/models/genshinAssets/shared/AssetPlacement";

// A part to compare with the far models: where some of its copies stand, and every far vertex as nine numbers, its
// Place, its normal and its colour, in memory every worker shares
export interface FarPaintSource extends PartSource {
  farVertices: Float32Array;
  places: Pick<AssetPlacement, "position" | "rotation" | "scale">[];
}
