import type { LaidGround } from "#src/models/world/LaidGround";
import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";
import type { GroundCutsGrid } from "genshin-engine";

// What a region lays over Windrise's ground: its grounds that have arrived, in the order they did, and the paint and
// The cuts they all share, where a fit of them is published
export interface LaidRegion {
  cuts?: GroundCutsGrid | undefined;
  grounds: readonly LaidGround[];
  paint?: RegionGroundPaint | undefined;
}
