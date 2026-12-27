// The value a share of a sorted list lies at or below, 0 for an empty list
export const getQuantile = (sorted: readonly number[], share: number): number =>
  sorted[Math.min(Math.floor(sorted.length * share), sorted.length - 1)] ?? 0;
