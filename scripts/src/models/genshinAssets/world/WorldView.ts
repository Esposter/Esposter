import type { GroundPoint } from "genshin-engine";

// What a derived world is read across, in the game's axes: the square of half side `viewMetres` round its place, and
// The outlines of the areas its ground is fitted in, so what stands on that ground is read with it
export interface WorldView {
  outlines: readonly (readonly GroundPoint[])[];
  place: GroundPoint;
  viewMetres: number;
}
