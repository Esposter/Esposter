import type { Vector } from "#src/models/shared/Vector";

import { computeSymmetricEigen } from "#src/services/shared/computeSymmetricEigen";
import { Vector3 } from "three";

// Points' spread along each of their principal axes: their centroid, and the axes their covariance's eigenvectors
// Point along, from the greatest spread to the least, each point weighing what `weights` gives it, or all alike
export const computePrincipalAxes = (
  points: readonly Vector[],
  weights: readonly number[] = points.map(() => 1),
): { axes: Vector3[]; centroid: Vector3 } => {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const centroid = points
    .reduce((sum, point, index) => sum.addScaledVector(new Vector3(...point), weights[index] ?? 0), new Vector3())
    .divideScalar(total);
  const covariance = [0, 1, 2].map((row) =>
    [0, 1, 2].map(
      (column) =>
        points.reduce(
          (sum, point, index) =>
            sum +
            (weights[index] ?? 0) *
              ((point[row] ?? 0) - centroid.getComponent(row)) *
              ((point[column] ?? 0) - centroid.getComponent(column)),
          0,
        ) / total,
    ),
  );
  const { values, vectors } = computeSymmetricEigen(covariance);
  const axes = [0, 1, 2]
    .toSorted((firstAxis, secondAxis) => (values[secondAxis] ?? 0) - (values[firstAxis] ?? 0))
    .map((index) => new Vector3(...(vectors[index] ?? [0, 0, 0])).normalize());
  return { axes, centroid };
};
