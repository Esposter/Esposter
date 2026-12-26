// The world's land at a place, as the world lays it: its ground's height, and how high that stands over the water
// There, negative under it, by the ground height read for the place
export interface WorldLand {
  getGroundHeight: (x: number, z: number) => number;
  getHeightOverWater: (x: number, z: number, groundHeight: number) => number;
}
