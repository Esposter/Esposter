import type { ConvertedClipKey } from "#src/models/genshinAssets/interface/ConvertedClipKey";

// A curve of a clip's Convert export, its Unity YAML: the CRC32 of the path it moves, the transform attribute it moves
// (1 for position, 2 for rotation, 3 for scale and 4 for Euler angles) where it is a transform's, and its keys in time
// Order. A float curve has no attribute: its binding names it by a hash the YAML does not carry
export interface ConvertedClipCurve {
  attribute?: number;
  keys: ConvertedClipKey[];
  pathHash: number;
}
