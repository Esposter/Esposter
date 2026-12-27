import type { Vector } from "#src/models/shared/Vector";

import { computeMedian } from "#src/services/recreation/statistics/computeMedian";
import { mapVector } from "#src/services/shared/mapVector";

// The middle of a list of vectors, a channel at a time, so a few far from the rest do not move it
export const computeMedianVector = (vectors: readonly Vector[]): Vector =>
  mapVector((channel) => computeMedian(vectors.map((vector) => vector[channel])));
