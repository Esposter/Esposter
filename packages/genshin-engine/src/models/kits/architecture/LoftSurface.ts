// Lofts' surface as a geometry's arrays, each face with corners of its own so it is lit flat, in its loft's colour in
// Linear light. `faceIndices` holds each triangle's face by its number among its loft's
export interface LoftSurface {
  colors: Float32Array;
  faceIndices: Uint32Array;
  indices: Uint32Array;
  normals: Float32Array;
  positions: Float32Array;
}
