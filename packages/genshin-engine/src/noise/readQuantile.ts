// A share of the values a band holds read off its quantiles, linearly between the two either side
export const readQuantile = (quantiles: readonly number[], share: number): number => {
  const position = share * (quantiles.length - 1);
  const lower = Math.floor(position);
  const low = quantiles[lower] ?? 0;
  const high = quantiles[lower + 1] ?? low;
  return low + (high - low) * (position - lower);
};
