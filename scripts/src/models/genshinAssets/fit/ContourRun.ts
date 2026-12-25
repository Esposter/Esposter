import type { MeshContour } from "#src/models/genshinAssets/fit/MeshContour";

// One part of a mesh followed up its cuts: its contour at each cut from the one it starts at, one a cut
export interface ContourRun {
  contours: MeshContour[];
  start: number;
}
