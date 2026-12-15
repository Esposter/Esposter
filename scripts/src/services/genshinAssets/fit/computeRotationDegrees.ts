import { computeDotProduct } from "#src/services/genshinAssets/fit/computeDotProduct";

// The angle between two quaternions, the smaller of the two arcs between them
export const computeRotationDegrees = (from: number[], to: number[]): number => {
  const dot = computeDotProduct(from, to);
  const fromLength = Math.hypot(...from);
  const toLength = Math.hypot(...to);
  const cosine = Math.min(Math.abs(dot) / (fromLength * toLength), 1);
  return ((2 * Math.acos(cosine)) / Math.PI) * 180;
};
