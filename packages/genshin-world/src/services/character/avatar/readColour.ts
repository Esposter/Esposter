import type { Vector3Tuple, Vector4Tuple } from "three";

// A colour the material holds, as the three components the shading reads, or none where it holds no such colour
export const readColour = (colors: Readonly<Record<string, Vector4Tuple>>, name: string): undefined | Vector3Tuple => {
  const colour = colors[name];
  return colour && [colour[0], colour[1], colour[2]];
};
