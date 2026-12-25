// A point of a part's surface as its material reads it: how far its face looks up, as its normal's height, its texture
// Coordinates, and its vertices' colour there, red, green, blue and alpha, white where the mesh holds none
export interface SurfacePoint {
  up: number;
  uv: readonly [number, number];
  vertexColour: readonly number[];
}
