import type { RgbColor } from "#src/models/genshinAssets/relief/RgbColor";

import { computeMedian } from "#src/services/recreation/statistics/computeMedian";

// The middle colour of several, channel by channel, so a road, a mark or a roof among them does not tint it
export const computeMedianColor = (colors: readonly RgbColor[]): RgbColor => [
  computeMedian(colors.map(([red]) => red)),
  computeMedian(colors.map(([, green]) => green)),
  computeMedian(colors.map((color) => color[2])),
];
