import type { RegionGround } from "#src/models/world/RegionGround";
import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";
import type { TerrainPieceDomain } from "#src/models/world/TerrainPieceDomain";
import type { GroundCutsGrid } from "genshin-engine";

// A region's ground laid over Windrise's: its record, for a piece of an outlined area the domain it is the surface of,
// And its region's paint and cuts where a fit of them is published, which every piece of the region shares. A plateau
// Has no domain, and stands over the base as its features do
export interface LaidGround {
  cuts?: GroundCutsGrid | undefined;
  domain?: TerrainPieceDomain | undefined;
  ground: RegionGround;
  paint?: RegionGroundPaint | undefined;
}
