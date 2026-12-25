import { computeMean } from "#src/services/recreation/statistics/computeMean";

// The share of a piece's residual its gate leaves room for, from what the ground above it misses by at each of the
// Bar's samples and the residual's own height there. The residual is noise fitted by its statistics, never by its
// Heights, so it adds to the misses, and at full strength it can carry a ground that holds its gate past it: the share
// Is the most of it whose composed misses still read the gate, one where they hold it whole. A ground that misses its
// Gate alone is refused whatever its residual, so its share is one
export const getTerrainResidualShare = (
  misses: readonly number[],
  residuals: readonly number[],
  gate: number,
): number => {
  // The mean square of the misses less a share of the residual, as a quadratic in that share, less the gate's square
  const square = computeMean(residuals.map((residual) => residual ** 2));
  const product = computeMean(misses.map((miss, index) => miss * (residuals[index] ?? 0)));
  const excess = computeMean(misses.map((miss) => miss ** 2)) - gate ** 2;
  if (excess > 0 || square - 2 * product + excess <= 0) return 1;
  return (product + Math.sqrt(product ** 2 - square * excess)) / square;
};
