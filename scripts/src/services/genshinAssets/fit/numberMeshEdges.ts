import type { EdgedMesh } from "#src/models/genshinAssets/fit/EdgedMesh";
import type { Vector } from "#src/models/shared/Vector";

import { joinMeshVertices } from "#src/services/genshinAssets/fit/joinMeshVertices";
import { toEdgeKey } from "#src/services/genshinAssets/fit/toEdgeKey";

// A mesh's faces over its vertices joined by where they stand, so a texture's seam parts no two faces, and each edge
// Between them numbered in the order it is met
export const numberMeshEdges = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
): Pick<EdgedMesh, "faceEdges" | "faces"> => {
  const joined = joinMeshVertices(vertices);
  const edgeNumberMap = new Map<string, number>();
  const toEdgeNumber = (first: number, second: number): number => {
    const key = toEdgeKey(first, second);
    const edge = edgeNumberMap.get(key) ?? edgeNumberMap.size;
    edgeNumberMap.set(key, edge);
    return edge;
  };
  const joinedFaces = faces.map(([first, second, third]): Vector => [
    joined[first] ?? first,
    joined[second] ?? second,
    joined[third] ?? third,
  ]);
  return {
    faceEdges: joinedFaces.map(([first, second, third]) => [
      toEdgeNumber(first, second),
      toEdgeNumber(second, third),
      toEdgeNumber(third, first),
    ]),
    faces: joinedFaces,
  };
};
