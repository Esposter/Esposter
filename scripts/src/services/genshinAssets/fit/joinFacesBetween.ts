import type { EdgedMesh } from "#src/models/genshinAssets/fit/EdgedMesh";

import { createDisjointSet } from "#src/services/genshinAssets/fit/createDisjointSet";

// The faces of a mesh a walk over it joins without leaving the heights between two cuts, its vertices each as height, x
// And z: two faces are joined where they share an edge that stands between the cuts. Returns the group a face is in
export const joinFacesBetween = (
  { faceEdges, faces, vertices }: EdgedMesh,
  low: number,
  high: number,
): ((face: number) => number) => {
  const { findRoot, join } = createDisjointSet(faces.length);
  const edgeFaceMap = new Map<number, number>();
  for (const [face, corners] of faces.entries())
    for (let index = 0; index < 3; index++) {
      const first = corners[index] ?? 0;
      const second = corners[(index + 1) % 3] ?? 0;
      const [firstHeight] = vertices[first] ?? [0, 0, 0];
      const [secondHeight] = vertices[second] ?? [0, 0, 0];
      if (Math.max(firstHeight, secondHeight) <= low || Math.min(firstHeight, secondHeight) >= high) continue;
      const edge = faceEdges[face]?.[index] ?? 0;
      const other = edgeFaceMap.get(edge);
      if (other === undefined) edgeFaceMap.set(edge, face);
      else join(other, face);
    }
  return findRoot;
};
