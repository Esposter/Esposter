import { takeOne } from "@esposter/shared";

// The sum of two lists' products, value by value: a quaternion's dot product with another's, or a face's corners'
// Values by a point's weights over them
export const computeDotProduct = (from: readonly number[], to: readonly number[]): number =>
  from.reduce((sum, component, index) => sum + component * takeOne(to, index), 0);
