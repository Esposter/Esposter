import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";
import type { Loft } from "genshin-engine";
import type { Except } from "type-fest";

import { takeOne } from "@esposter/shared";
import { computeLoftSurface } from "genshin-engine";

const toVectors = (values: ArrayLike<number>): Vector[] =>
  Array.from({ length: values.length / 3 }, (_vector, index): Vector => [
    takeOne(values, index * 3),
    takeOne(values, index * 3 + 1),
    takeOne(values, index * 3 + 2),
  ]);
// Lofts' surface as the kit draws it, with the face of its loft each triangle belongs to
export const toLoftMesh = (lofts: readonly Except<Loft, "color">[]): { faceIndices: Uint32Array } & SurfaceMesh => {
  const { faceIndices, indices, positions } = computeLoftSurface(lofts.map((loft) => ({ ...loft, color: 0 })));
  return { faceIndices, faces: toVectors(indices), vertices: toVectors(positions) };
};
