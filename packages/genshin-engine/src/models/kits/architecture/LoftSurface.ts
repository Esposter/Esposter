import type { Vector3Tuple } from "three";

// Lofts' surface as a geometry's arrays, each face with corners of its own so it is lit flat, in its loft's colour in
// Linear light. `faceIndices` holds each triangle's face by its number among its loft's. `shines` and `shineRims` hold
// A crystal's own light and its rim's with the rim's power, only where one of the lofts shines, and `glows` the light
// Each vertex gives off while the lamps are lit, only where one of them gives off any or shines. `bounds` are the least
// And the greatest corner of the box round them all, so nothing reads every vertex again to find them
export interface LoftSurface {
  bounds: { max: Vector3Tuple; min: Vector3Tuple };
  colors: Float32Array;
  faceIndices: Uint32Array;
  glows?: Float32Array;
  indices: Uint32Array;
  normals: Float32Array;
  positions: Float32Array;
  shineRims?: Float32Array;
  shines?: Float32Array;
}
