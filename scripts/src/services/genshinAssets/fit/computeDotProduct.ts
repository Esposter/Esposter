import { takeOne } from "@esposter/shared";

// The sum of two vectors' products, a quaternion's dot product with another's
export const computeDotProduct = (from: number[], to: number[]): number =>
  from.reduce((sum, component, index) => sum + component * takeOne(to, index), 0);
