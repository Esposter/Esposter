import type { DataTexture, Vector2 } from "three";
import type { UniformNode } from "three/webgpu";

// The grass trail, the bend each texel of a square round the character records as it is passed through. The square is
// Toroidal: a texel holds the one world cell its index names, so the square moves with the character by reusing the
// Texels it leaves behind. The bends are in ground coordinates, and the texture carries them encoded in two bytes
export interface GrassTrail {
  // The first component of each bend still visible in the texture
  activeOffsets: number[];
  // Each texel's bend, two numbers each in [-1, 1], which the texture encodes
  bends: Float32Array;
  // The world cell of each active bend, written when stamped
  cells: Float64Array;
  // The square's centre in world coordinates, which the grass fades the trail out past
  center: UniformNode<"vec2", Vector2>;
  // Signed normalized red and green channels, one byte per axis
  data: Int8Array;
  texture: DataTexture;
}
