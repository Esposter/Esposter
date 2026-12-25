import type { Vector } from "#src/models/shared/Vector";
import type { Vector3 } from "three";

import { computePrincipalAxes } from "#src/services/genshinAssets/fit/computePrincipalAxes";
import { computeTriangleArea } from "#src/services/genshinAssets/fit/computeTriangleArea";
import { ORIGIN } from "#src/services/genshinAssets/fit/constants";

const toMiddle = (first: Readonly<Vector>, second: Readonly<Vector>): Vector => [
  (first[0] + second[0]) / 2,
  (first[1] + second[1]) / 2,
  (first[2] + second[2]) / 2,
];
// The axes a mesh's surface spreads along, from the greatest spread to the least, exact rather than read off points
// Drawn from it, so a symmetrical mesh's axes are its own: a face spreads as the middles of its three edges do, each
// Weighing a third of its area. A mesh of no area spreads along none
export const computeMeshAxes = (vertices: readonly Vector[], faces: readonly Vector[]): Vector3[] => {
  const points: Vector[] = [];
  const weights: number[] = [];
  for (const corners of faces) {
    const [first = ORIGIN, second = ORIGIN, third = ORIGIN] = corners.map((corner) => vertices[corner]);
    const weight = computeTriangleArea(first, second, third) / 3;
    points.push(toMiddle(first, second), toMiddle(second, third), toMiddle(third, first));
    weights.push(weight, weight, weight);
  }
  return weights.some((weight) => weight > 0) ? computePrincipalAxes(points, weights).axes : [];
};
