import type { LoftShine } from "#src/models/kits/architecture/LoftShine";

// A shape lofted along its own axis: one convex outline in the unit square, stretched at each ring over that ring's
// Rectangle, so a box, a prism, a column, a gable and a spire are each one outline and a few rings. The outline runs
// Counterclockwise seen from the axis's head. Its faces are numbered round the outline a band at a time from the foot,
// Then its foot's cap and its head's. All of them are drawn unless `faces` names the ones that are, as an open wall
// Draws one face of its box. A loft of one ring is a sheet, its two caps its two sides. The rotation turns the loft's
// Axis from upright, and its lengths are in metres in the frame it is turned into. Its faces that look up are drawn in
// `upColor` where it holds one, as snow lies on a ledge. A window or a lamp gives off its `glow`, in linear light,
// While the lamps are lit, and a crystal its `shine` at every hour. A passable one, such as a tree's crown, is walked
// Through
export interface Loft {
  color: number;
  faces?: number[] | undefined;
  glow?: [red: number, green: number, blue: number] | undefined;
  isPassable?: boolean | undefined;
  outline: [x: number, z: number][];
  rings: LoftRing[];
  rotation: [x: number, y: number, z: number, w: number];
  shine?: LoftShine | undefined;
  upColor?: number | undefined;
}
// A ring of a loft: its height along the loft's axis, then the rectangle its outline is stretched over, across that
// Axis
export type LoftRing = [height: number, minX: number, minZ: number, maxX: number, maxZ: number];
