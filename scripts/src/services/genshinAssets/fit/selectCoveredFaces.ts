import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";
import type { Except } from "type-fest";

import { computeDotProduct } from "#src/services/genshinAssets/fit/computeDotProduct";
import { computeFaceNormal } from "#src/services/genshinAssets/fit/computeFaceNormal";
import { computeTriangleArea } from "#src/services/genshinAssets/fit/computeTriangleArea";
import { toLoftMesh } from "#src/services/genshinAssets/fit/toLoftMesh";
import { LOFT_FACE_COVER_SHARE } from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";

// Where on a triangle its cover is read, as its corners' weights: its middle, and near each corner
const COVER_WEIGHTS: readonly Vector[] = [
  [1 / 3, 1 / 3, 1 / 3],
  [0.7, 0.15, 0.15],
  [0.15, 0.7, 0.15],
  [0.15, 0.15, 0.7],
];
// A loft's faces that lie on the surface it stands for, by the share of each's area within the tolerance of it. A loft
// Is closed where the game's piece is open, so the back of a wall and the cap of a shaft are faces of the loft alone,
// And a face looking the other way from the surface it lies on is the back of a sheet
export const selectCoveredFaces = (
  loft: Except<Loft, "color">,
  { faces: meshFaces, vertices: meshVertices }: SurfaceMesh,
  getDistance: (point: Readonly<Vector>) => { distance: number; face: number },
  tolerance: number,
): number[] => {
  const { faceIndices, faces, vertices } = toLoftMesh([loft]);
  const faceAreas = new Map<number, { area: number; covered: number }>();
  for (const [triangle, [first, second, third]] of faces.entries()) {
    const corners = [takeOne(vertices, first), takeOne(vertices, second), takeOne(vertices, third)] as const;
    const area = computeTriangleArea(...corners);
    const face = takeOne(faceIndices, triangle);
    const normal = computeFaceNormal(...corners);
    const sum = faceAreas.get(face) ?? { area: 0, covered: 0 };
    const coveredCount = COVER_WEIGHTS.filter((weights) => {
      const point = [0, 1, 2].map((axis) =>
        corners.reduce((total, corner, index) => total + takeOne(corner, axis) * takeOne(weights, index), 0),
      );
      const { distance, face: meshFace } = getDistance([takeOne(point), takeOne(point, 1), takeOne(point, 2)]);
      if (distance > tolerance) return false;
      const [meshFirst, meshSecond, meshThird] = takeOne(meshFaces, meshFace);
      const meshNormal = computeFaceNormal(
        takeOne(meshVertices, meshFirst),
        takeOne(meshVertices, meshSecond),
        takeOne(meshVertices, meshThird),
      );
      return computeDotProduct(normal, meshNormal) > 0;
    }).length;
    sum.area += area;
    sum.covered += (area * coveredCount) / COVER_WEIGHTS.length;
    faceAreas.set(face, sum);
  }
  return Array.from(faceAreas).flatMap(([face, { area, covered }]) =>
    area > 0 && covered >= area * LOFT_FACE_COVER_SHARE ? [face] : [],
  );
};
