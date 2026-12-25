import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";
import type { Vector } from "#src/models/shared/Vector";
import type { WaterSurface } from "genshin-engine";

import { computeFaceNormal } from "#src/services/genshinAssets/fit/computeFaceNormal";
import { computeOutlineArea } from "#src/services/genshinAssets/fit/computeOutlineArea";
import { joinMeshVertices } from "#src/services/genshinAssets/fit/joinMeshVertices";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { simplifyPath } from "#src/services/genshinAssets/fit/simplifyPath";
import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import {
  WATER_MAX_SLOPE,
  WATER_MIN_AREA,
  WATER_OUTLINE_DECIMALS,
  WATER_OUTLINE_TOLERANCE,
} from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";

// The closed outlines round some of a mesh's triangles: the sides only one of them has, walked end to end
const readOutlines = (faces: readonly Vector[]): number[][] => {
  const sides = faces.flatMap(([first, second, third]): [number, number][] => [
    [first, second],
    [second, third],
    [third, first],
  ]);
  const sideKeys = new Set(sides.map(([from, to]) => `${from},${to}`));
  const cornerNextCornersMap = new Map<number, number[]>();
  for (const [from, to] of sides)
    if (!sideKeys.has(`${to},${from}`)) cornerNextCornersMap.set(from, [...(cornerNextCornersMap.get(from) ?? []), to]);
  const outlines: number[][] = [];
  for (const start of cornerNextCornersMap.keys())
    while (cornerNextCornersMap.get(start)?.length) {
      const outline: number[] = [];
      let vertex: number | undefined = start;
      do {
        outline.push(vertex);
        vertex = cornerNextCornersMap.get(vertex)?.pop();
      } while (vertex !== undefined && vertex !== start);
      outlines.push(outline);
    }
  return outlines;
};
// A closed outline thinned to the corners it bends at, split at the corner farthest from its first, since a path whose
// Ends meet has no chord to thin against
const simplifyOutline = (outline: readonly Vector[]): Vector[] => {
  const [startX, , startZ] = takeOne(outline);
  const distances = outline.map(([x, , z]) => Math.hypot(x - startX, z - startZ));
  const farthest = distances.indexOf(Math.max(...distances));
  return [
    ...simplifyPath(outline.slice(0, farthest + 1), WATER_OUTLINE_TOLERANCE).slice(0, -1),
    ...simplifyPath([...outline.slice(farthest), takeOne(outline)], WATER_OUTLINE_TOLERANCE).slice(0, -1),
  ];
};
// The still surfaces of a water mesh, each at its level inside its outline: its level triangles, joined into the
// Pieces they make. What falls or runs between two levels is no still surface, so it is left out, and so is a piece
// Too small to see. An island in a surface is ground standing over it, which hides the water itself, so only a
// Piece's outer outline is kept
export const computeWaterSurfaces = ({ faces, vertices }: SurfaceMesh): WaterSurface[] => {
  const joined = joinMeshVertices(vertices);
  const levelFaces = faces
    .map(([first, second, third]): Vector => [takeOne(joined, first), takeOne(joined, second), takeOne(joined, third)])
    .filter(([first, second, third]) => {
      const [x, y, z] = computeFaceNormal(
        takeOne(vertices, first),
        takeOne(vertices, second),
        takeOne(vertices, third),
      );
      return Math.hypot(x, z) < Math.abs(y) * WATER_MAX_SLOPE;
    });
  return splitMeshComponents(vertices, levelFaces).flatMap((component): WaterSurface[] => {
    const outlines = readOutlines(component.map((face) => takeOne(levelFaces, face))).map((outline) =>
      outline.map((vertex) => takeOne(vertices, vertex)),
    );
    const areas = outlines.map((outline) => computeOutlineArea(outline.map(([x, , z]) => ({ x, z }))));
    const area = Math.max(...areas);
    if (area < WATER_MIN_AREA) return [];
    const outer = takeOne(outlines, areas.indexOf(area));
    return [
      {
        level: roundFitted(outer.reduce((sum, [, y]) => sum + y, 0) / outer.length, WATER_OUTLINE_DECIMALS),
        outline: simplifyOutline(outer).map(([x, , z]) => ({
          x: roundFitted(x, WATER_OUTLINE_DECIMALS),
          z: roundFitted(z, WATER_OUTLINE_DECIMALS),
        })),
      },
    ];
  });
};
