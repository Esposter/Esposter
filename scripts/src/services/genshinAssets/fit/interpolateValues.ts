import { blendRotation } from "#src/services/genshinAssets/fit/blendRotation";
import { blendVector } from "#src/services/genshinAssets/fit/blendVector";
import { takeOne } from "@esposter/shared";

// A track's value at a span of its length, from its first value at 0 to its last at 1. The span falls between two of
// Its values, which are blended by the fraction of the way it is between them. A track of one value holds it everywhere
export const interpolateValues = (values: number[][], span: number, isRotation: boolean): number[] => {
  if (values.length === 1) return takeOne(values);
  const position = Math.min(Math.max(span, 0), 1) * (values.length - 1);
  const index = Math.min(Math.floor(position), values.length - 2);
  const from = takeOne(values, index);
  const to = takeOne(values, index + 1);
  const fraction = position - index;
  return isRotation ? blendRotation(from, to, fraction) : blendVector(from, to, fraction);
};
