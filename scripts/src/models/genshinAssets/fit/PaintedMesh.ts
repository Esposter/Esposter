// A mesh's surface with its colours, flat for the many times it is projected: three coordinates a vertex, three corners
// A face, and three channels a face, in sRGB from zero to one
export interface PaintedMesh {
  colours: Float32Array;
  faces: Uint32Array;
  vertices: Float32Array;
}
