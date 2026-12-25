import type { LoftBasis } from "#src/models/genshinAssets/fit/LoftBasis";
import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";

import { computeMeshAxes } from "#src/services/genshinAssets/fit/computeMeshAxes";
import { takeOne } from "@esposter/shared";
import { Vector3 } from "three";

// A frame turned about the upright by less than this, in radians, or by a quarter turn, is the mesh's own
const MIN_TURN = 0.01;
// The frames a piece's loft is tried in: the mesh's own axes, those turned about the upright onto the piece's longest
// Level edge, as a wall built at an angle stands, and the axes the piece spreads along, as a sloping beam lies, each
// With its three directions in turn as the loft's axis
export const getLoftBases = (mesh: SurfaceMesh): LoftBasis[] => {
  const { faces, vertices } = mesh;
  let longest = 0;
  let turn = 0;
  for (const corners of faces)
    for (const [index, corner] of corners.entries()) {
      const [fromX, , fromZ] = takeOne(vertices, corner);
      const [toX, , toZ] = takeOne(vertices, corners[(index + 1) % 3] ?? corner);
      const length = Math.hypot(toX - fromX, toZ - fromZ);
      if (length <= longest) continue;
      longest = length;
      turn = Math.atan2(toZ - fromZ, toX - fromX);
    }
  const frames: LoftBasis[] = [[new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]];
  if (Math.abs(Math.sin(turn * 2)) > MIN_TURN)
    frames.push([
      new Vector3(Math.cos(turn), 0, Math.sin(turn)),
      new Vector3(0, 1, 0),
      new Vector3(-Math.sin(turn), 0, Math.cos(turn)),
    ]);
  const [first, second] = computeMeshAxes(vertices, faces);
  if (first && second && Number.isFinite(first.lengthSq()) && Number.isFinite(second.lengthSq()))
    frames.push([first, second, first.clone().cross(second)]);
  return frames.flatMap(([x, y, z]): LoftBasis[] => [
    [x, y, z],
    [y, z, x],
    [z, x, y],
  ]);
};
