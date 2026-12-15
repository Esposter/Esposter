import { takeOne } from "@esposter/shared";

// The largest difference between two vectors' components, a scale's error
export const computeLargestDifference = (from: number[], to: number[]): number =>
  Math.max(...from.map((component, index) => Math.abs(component - takeOne(to, index))));
