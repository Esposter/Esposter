// Baseline / row mean → a throughput multiplier: baseline reads 1.00×, faster tasks > 1, slower < 1. A
// Sub-1 ratio goes through `toPrecision` so a 200×-slower task keeps its significant digits rather than
// Collapsing to 0.00×.
export const formatRelative = (baselineMean: number, mean: number): string => {
  const ratio = baselineMean / mean;
  return `${ratio >= 1 ? ratio.toFixed(2) : Number(ratio.toPrecision(2))}×`;
};
