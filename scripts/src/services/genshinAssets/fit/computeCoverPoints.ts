import type { Vector } from "#src/models/shared/Vector";

import { mapVector } from "#src/services/shared/mapVector";

// Where on a triangle its cover is read, as its corners' weights: its middle, and near each corner
const COVER_WEIGHTS: readonly Vector[] = [
  [1 / 3, 1 / 3, 1 / 3],
  [0.7, 0.15, 0.15],
  [0.15, 0.7, 0.15],
  [0.15, 0.15, 0.7],
];
// The points of a triangle its cover by another surface is read at
export const computeCoverPoints = (
  first: Readonly<Vector>,
  second: Readonly<Vector>,
  third: Readonly<Vector>,
): Vector[] =>
  COVER_WEIGHTS.map(([firstWeight, secondWeight, thirdWeight]) =>
    mapVector((axis) => first[axis] * firstWeight + second[axis] * secondWeight + third[axis] * thirdWeight),
  );
