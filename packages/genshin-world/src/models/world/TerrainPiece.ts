import type { TerrainPieceDomain } from "#src/models/world/TerrainPieceDomain";

// A piece of a region's ground: its domain and the surface it is over that domain, its own alone
export interface TerrainPiece {
  domain: TerrainPieceDomain;
  getHeight: (x: number, z: number) => number;
}
