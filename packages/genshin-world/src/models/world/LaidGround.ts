import type { RegionGround } from "#src/models/world/RegionGround";
import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";
import type { TerrainPieceDomain } from "#src/models/world/TerrainPieceDomain";

// A region's ground laid over Windrise's: its record, for a piece of an outlined area the domain it is the surface of,
// And its region's paint where a fit of it is published. A plateau has no domain, and stands over the base as its
// Features do
export interface LaidGround {
  domain?: TerrainPieceDomain | undefined;
  ground: RegionGround;
  paint?: RegionGroundPaint | undefined;
}
