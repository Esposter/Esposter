import { compareNumbers } from "#src/services/function/compareNumbers";

export const computeMedian = (values: readonly number[]): number => {
  const sorted = values.toSorted(compareNumbers);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle] ?? Number.NaN;
  else return ((sorted[middle - 1] ?? Number.NaN) + (sorted[middle] ?? Number.NaN)) / 2;
};
