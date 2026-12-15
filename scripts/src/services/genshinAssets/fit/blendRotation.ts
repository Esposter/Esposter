import { blendVector } from "#src/services/genshinAssets/fit/blendVector";
import { computeDotProduct } from "#src/services/genshinAssets/fit/computeDotProduct";

// A quaternion of unit length, blended by the shorter arc and normalised, so its angle to each end is the blend's
export const blendRotation = (from: number[], to: number[], fraction: number): number[] => {
  const sign = computeDotProduct(from, to) < 0 ? -1 : 1;
  const blended = blendVector(
    from,
    to.map((component) => component * sign),
    fraction,
  );
  const length = Math.hypot(...blended);
  return length === 0 ? blended : blended.map((component) => component / length);
};
