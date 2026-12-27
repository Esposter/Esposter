import type { Vector } from "#src/models/shared/Vector";

import { computeMean } from "#src/services/recreation/statistics/computeMean";
import { mapVector } from "#src/services/shared/mapVector";

// The mean of a list of vectors, a channel at a time
export const computeMeanVector = (vectors: readonly Vector[]): Vector =>
  mapVector((channel) => computeMean(vectors.map((vector) => vector[channel])));
