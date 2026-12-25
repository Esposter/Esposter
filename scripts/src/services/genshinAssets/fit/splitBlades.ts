import type { Vector } from "#src/models/shared/Vector";

import { clusterVectors } from "#src/services/genshinAssets/fit/clusterVectors";
import { seedClusterMeans } from "#src/services/genshinAssets/fit/seedClusterMeans";
import { STATUE_BLADE_MIN_SAMPLES } from "#src/services/genshinAssets/shared/constants";

// A piece's points split into `count` blades by k-means; a blade too few points reach is left out
export const splitBlades = (points: readonly Vector[], count: number, random: () => number): Vector[][] => {
  const clusters = clusterVectors(points, seedClusterMeans(points, count, random));
  return Array.from({ length: count }, (_blade, blade) =>
    points.filter((_point, index) => clusters[index] === blade),
  ).filter(({ length }) => length >= STATUE_BLADE_MIN_SAMPLES);
};
