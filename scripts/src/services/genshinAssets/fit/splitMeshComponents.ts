import type { Vector } from "#src/models/shared/Vector";

import { createDisjointSet } from "#src/services/genshinAssets/fit/createDisjointSet";
import { joinMeshVertices } from "#src/services/genshinAssets/fit/joinMeshVertices";

// A mesh's triangles grouped into the pieces they join into, two triangles one piece where they share a corner, its
// Corners joined by where they stand. Returns each piece's triangles by their index among the faces, the pieces in the
// Order their first triangle comes
export const splitMeshComponents = (vertices: readonly Vector[], faces: readonly Vector[]): number[][] => {
  const joined = joinMeshVertices(vertices);
  const { findRoot, join } = createDisjointSet(vertices.length);
  for (const [first, second, third] of faces) {
    join(joined[first] ?? first, joined[second] ?? second);
    join(joined[first] ?? first, joined[third] ?? third);
  }
  const rootFacesMap = new Map<number, number[]>();
  for (const [index, face] of faces.entries()) {
    const root = findRoot(joined[face[0]] ?? face[0]);
    const pieceFaces = rootFacesMap.get(root) ?? [];
    pieceFaces.push(index);
    rootFacesMap.set(root, pieceFaces);
  }
  return [...rootFacesMap.values()];
};
