import type { LoftPaint } from "#src/models/kits/architecture/LoftPaint";

// A shape lofted along its own axis: one convex outline in the unit square, stretched at each ring over that ring's
// Rectangle, so a box, a prism, a column, a gable and a spire are each one outline and a few rings. The outline runs
// Counterclockwise seen from the axis's head. Its faces are numbered round the outline a band at a time from the foot,
// Then its foot's cap and its head's. All of them are drawn unless `faces` names the ones that are, as an open wall
// Draws one face of its box. A loft of one ring is a sheet, its two caps its two sides. The rotation turns the loft's
// Axis from upright, and its lengths are in metres in the frame it is turned into. A loft with a `headPaint` is drawn
// In its own paint at its foot, passing evenly into that one at its head. A passable one, such as a tree's crown, is
// Walked through
export interface Loft extends LoftPaint {
  faces?: number[] | undefined;
  headPaint?: LoftPaint | undefined;
  isPassable?: boolean | undefined;
  outline: [x: number, z: number][];
  rings: LoftRing[];
  rotation: [x: number, y: number, z: number, w: number];
}
// A ring of a loft: its height along the loft's axis, then the rectangle its outline is stretched over, across that
// Axis
export type LoftRing = [height: number, minX: number, minZ: number, maxX: number, maxZ: number];
