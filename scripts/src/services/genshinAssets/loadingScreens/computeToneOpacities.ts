import { computeUpperMedian } from "#src/services/recreation/statistics/computeUpperMedian";

// The opacity each tone's layer is drawn in, its tones stacked one over another, so that what shows is each tone's own
// Median share: a layer over others already drawn adds only what they leave
export const computeToneOpacities = (shares: Float32Array, splits: readonly number[]): number[] => {
  let drawnOpacity = 0;
  return splits.map((split, index) => {
    const nextSplit = splits[index + 1] ?? Infinity;
    const toneShares = shares.filter((share) => share > split && share <= nextSplit);
    const median = toneShares.length > 0 ? computeUpperMedian(toneShares) : split;
    const opacity = (median - drawnOpacity) / (1 - drawnOpacity);
    drawnOpacity = median;
    return Number(opacity.toFixed(2));
  });
};
