import type { AxisTrend } from "#src/models/genshinAssets/fit/AxisTrend";
import type { Vector } from "#src/models/shared/Vector";

import { computeMean } from "#src/services/recreation/statistics/computeMean";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { mapVector } from "#src/services/shared/mapVector";
import { MathUtils } from "three";

// Colours read at shares of the way up a loft's axis as the line that comes nearest them. Each end is held between the
// Least and the most of them, so a few points close together do not run the line past what is painted
export const fitAxisTrend = (points: readonly { color: Readonly<Vector>; share: number }[]): AxisTrend => {
  const mean = computeMeanVector(points.map(({ color: [red, green, blue] }) => [red, green, blue]));
  const meanShare = computeMean(points.map(({ share }) => share));
  const spread = points.reduce((sum, { share }) => sum + (share - meanShare) ** 2, 0);
  const slopes = mapVector((channel) =>
    spread > 0
      ? points.reduce((sum, { color, share }) => sum + (share - meanShare) * (color[channel] - mean[channel]), 0) /
        spread
      : 0,
  );
  const readEnd = (end: number): Vector =>
    mapVector((channel) => {
      const values = points.map(({ color }) => color[channel]);
      const value = mean[channel] + slopes[channel] * (end - meanShare);
      return MathUtils.clamp(value, Math.min(...values), Math.max(...values));
    });
  return { foot: readEnd(0), head: readEnd(1), mean };
};
