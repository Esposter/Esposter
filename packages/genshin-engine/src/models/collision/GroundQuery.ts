import type { GroundSample } from "#src/models/collision/GroundSample";

// The world's answers to where a moving thing may stand: the ground at a point, and the water's surface over it
export interface GroundQuery {
  getGround: (x: number, z: number) => GroundSample;
  // The ground's height alone at a point, one height sample where `getGround` takes five for the slope as well
  getHeight: (x: number, z: number) => number;
  // The water's level at a point, far under the ground where there is none (`NO_WATER_LEVEL`)
  getWaterLevel: (x: number, z: number) => number;
}
