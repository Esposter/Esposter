import type { Vector } from "#src/models/shared/Vector";

import { FAR_VERTEX_SIZE } from "#src/services/genshinAssets/farModels/constants";
import { computeDotProduct } from "#src/services/genshinAssets/fit/computeDotProduct";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { mapVector } from "#src/services/shared/mapVector";

// How far in metres a far vertex may stand from the part's own, and how alike the two must look
const MAX_DISTANCE = 0.03;
const MIN_ALIGNMENT = 0.95;
// How far apart in a channel the far vertices at one point may be coloured and still be one surface
const MAX_COLOUR_SPREAD = 0.05;
const NEIGHBOURS = [-1, 0, 1] as const;
const toCell = (value: number): number => Math.floor(value / MAX_DISTANCE);
// A reader of the colour the far models hold at a point of a surface looking the way given, over the far vertices as
// `FarPaintSource` shares them. It reads none where no far vertex stands, or where those that do are of two surfaces
export const createFarColourFinder = (
  farVertices: Float32Array,
): ((point: Readonly<Vector>, normal: Readonly<Vector>) => undefined | Vector) => {
  const readVector = (vertex: number, offset: number): Vector =>
    mapVector((channel) => farVertices[vertex * FAR_VERTEX_SIZE + offset + channel] ?? 0);
  const cellVerticesMap = Map.groupBy(
    Array.from({ length: farVertices.length / FAR_VERTEX_SIZE }, (_vertex, vertex) => vertex),
    (vertex) =>
      readVector(vertex, 0)
        .map((value) => toCell(value))
        .join(","),
  );
  return (point, normal) => {
    const [x, y, z] = [toCell(point[0]), toCell(point[1]), toCell(point[2])];
    const colours: Vector[] = [];
    for (const dx of NEIGHBOURS)
      for (const dy of NEIGHBOURS)
        for (const dz of NEIGHBOURS)
          for (const vertex of cellVerticesMap.get(`${x + dx},${y + dy},${z + dz}`) ?? []) {
            const place = readVector(vertex, 0);
            if (Math.hypot(place[0] - point[0], place[1] - point[1], place[2] - point[2]) > MAX_DISTANCE) continue;
            if (computeDotProduct(readVector(vertex, 3), normal) < MIN_ALIGNMENT) continue;
            colours.push(readVector(vertex, 6));
          }
    if (colours.length === 0) return undefined;
    const isOneSurface = mapVector((channel) => {
      const values = colours.map((colour) => colour[channel]);
      return Math.max(...values) - Math.min(...values);
    }).every((spread) => spread <= MAX_COLOUR_SPREAD);
    return isOneSurface ? computeMeanVector(colours) : undefined;
  };
};
