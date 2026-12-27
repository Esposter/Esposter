import type { BufferGeometry, Matrix4 } from "three";

// A geometry and every place a copy of it stands, each the matrix from the geometry's frame to the one it is placed in.
// A passable one, such as a tree's crown, is drawn and never collided with
export interface PlacedGeometry {
  geometry: BufferGeometry;
  isPassable?: boolean | undefined;
  matrices: readonly Matrix4[];
}
