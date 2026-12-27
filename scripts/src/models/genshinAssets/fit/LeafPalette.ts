import type { Vector } from "#src/models/shared/Vector";

// The colours a tree's leaves are drawn in, in linear light: a leaf's own, dark to light, the crown's top, and its
// Hollows. The top's colour is laid on by how far the leaf looks up, times a scale and past an offset
export interface LeafPalette {
  dark: Vector;
  hollow: Vector;
  light: Vector;
  top: Vector;
  topOffset: number;
  topScale: number;
}
