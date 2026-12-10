import type { GroundLayer } from "genshin-engine";

// The ground Volkodlak Tundra's grass is scattered over: its height at a point, the share of each of its layers there
// Given that height, and the water's level, under which no grass grows
export interface TundraGrassGround {
  getHeight: (x: number, z: number) => number;
  getWeights: (height: number, x: number, z: number) => Readonly<Record<GroundLayer, number>>;
  waterLevel: number;
}
