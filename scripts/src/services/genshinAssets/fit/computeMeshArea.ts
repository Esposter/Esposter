import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";

import { computeTriangleArea } from "#src/services/genshinAssets/fit/computeTriangleArea";
import { takeOne } from "@esposter/shared";

// A surface's area, its triangles' summed
export const computeMeshArea = ({ faces, vertices }: SurfaceMesh): number =>
  faces.reduce(
    (sum, [first, second, third]) =>
      sum + computeTriangleArea(takeOne(vertices, first), takeOne(vertices, second), takeOne(vertices, third)),
    0,
  );
