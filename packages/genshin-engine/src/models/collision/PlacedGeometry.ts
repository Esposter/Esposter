import type { BufferGeometry, Matrix4 } from "three";

// A geometry and every place a copy of it stands, each the matrix from the geometry's frame to the one it is placed in
export interface PlacedGeometry {
  geometry: BufferGeometry;
  matrices: readonly Matrix4[];
}
