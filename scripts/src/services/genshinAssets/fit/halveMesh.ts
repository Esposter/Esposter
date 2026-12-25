import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";

import { computeMeshArea } from "#src/services/genshinAssets/fit/computeMeshArea";
import { computeMeshAxes } from "#src/services/genshinAssets/fit/computeMeshAxes";
import { takeOne } from "@esposter/shared";
import { Vector3 } from "three";

// A mesh's triangles in two halves of its area, cut across the axis it spreads along most, each triangle whole in the
// Half its middle falls in, by their index among the faces. A mesh one triangle holds half of is not cut
export const halveMesh = ({ faces, vertices }: SurfaceMesh): [number[], number[]] => {
  const [axis = new Vector3(1, 0, 0)] = computeMeshAxes(vertices, faces);
  const corner = new Vector3();
  const placed = faces.map((face, index) => ({
    area: computeMeshArea({ faces: [face], vertices }),
    index,
    place: face.reduce((sum: number, vertex) => sum + corner.set(...takeOne<Vector[]>(vertices, vertex)).dot(axis), 0),
  }));
  const half = placed.reduce((sum, { area }) => sum + area, 0) / 2;
  const [lower, upper]: [number[], number[]] = [[], []];
  let reached = 0;
  for (const { area, index } of placed.toSorted((firstFace, secondFace) => firstFace.place - secondFace.place)) {
    (reached < half ? lower : upper).push(index);
    reached += area;
  }
  return [lower, upper];
};
