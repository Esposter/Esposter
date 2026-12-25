import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";

import { takeOne } from "@esposter/shared";

// Some of a mesh's triangles as a mesh of their own, holding only the corners they use
export const selectMeshFaces = (vertices: readonly Vector[], faces: readonly Vector[]): SurfaceMesh => {
  const corners = [...new Set(faces.flat())];
  const cornerIndexMap = new Map(corners.map((corner, index) => [corner, index]));
  return {
    faces: faces.map(([first, second, third]): Vector => [
      cornerIndexMap.get(first) ?? 0,
      cornerIndexMap.get(second) ?? 0,
      cornerIndexMap.get(third) ?? 0,
    ]),
    vertices: corners.map((corner) => takeOne(vertices, corner)),
  };
};
