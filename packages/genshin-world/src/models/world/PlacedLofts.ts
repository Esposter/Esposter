import type { PartLight } from "#src/models/world/PartLight";
import type { LoftSurface } from "genshin-engine";

// The lofts of one part that give off one light, as the arrays they are drawn from and each place they stand, sixteen
// Numbers a place, a matrix by its columns. Plain arrays, so a worker hands them over without a copy
export interface PlacedLofts {
  // Whether the body walks through them, as it does a tree's crown
  isPassable: boolean;
  light: PartLight;
  matrices: Float32Array;
  surface: LoftSurface;
}
