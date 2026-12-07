import { takeOne } from "@esposter/shared";

// The sum of two vectors' products, a quaternion's dot product with another's
export const computeDotProduct = (from: number[], to: number[]): number =>
  from.reduce((sum, component, index) => sum + component * takeOne(to, index), 0);
// A vector blended from one toward another by a fraction of the way between them
const blendVector = (from: number[], to: number[], fraction: number): number[] =>
  from.map((component, index) => component + (takeOne(to, index) - component) * fraction);
// A quaternion of unit length, blended by the shorter arc and normalised, so its angle to each end is the blend's
const blendRotation = (from: number[], to: number[], fraction: number): number[] => {
  const sign = computeDotProduct(from, to) < 0 ? -1 : 1;
  const blended = blendVector(
    from,
    to.map((component) => component * sign),
    fraction,
  );
  const length = Math.hypot(...blended);
  return length === 0 ? blended : blended.map((component) => component / length);
};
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
