// Lofts' surface as a geometry's arrays, each face with corners of its own so it is lit flat, in its loft's colour in
// Linear light. `faceIndices` holds each triangle's face by its number among its loft's. `glows` holds the light each
// Vertex gives off while the lamps are lit, only where one of the lofts gives off any, and `shines` and `shineRims` a
// Crystal's own and its rim's with the rim's power, only where one of them shines
export interface LoftSurface {
  colors: Float32Array;
  faceIndices: Uint32Array;
  glows?: Float32Array;
  indices: Uint32Array;
  normals: Float32Array;
  positions: Float32Array;
  shineRims?: Float32Array;
  shines?: Float32Array;
}
