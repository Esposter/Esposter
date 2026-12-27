import type { PlacedGeometry } from "genshin-engine";

import { Triangle, Vector3 } from "three";

// The least share of a face's normal that points up for it to be a floor: a slope of about two metres in one
const FLOOR_UP_SHARE = 0.4;
// The lowest floor laid over the land at each node of a square grid, by the node's row and then its column. A floor is
// A face that looks up, and one lies over the land where it stands no more than the tolerance beneath it, so what the
// Land itself covers, a cellar's floor or a rock's foot, is none. Where the land has no height there is no floor
export const computeFloorHeights = (
  parts: readonly PlacedGeometry[],
  getLandHeight: (x: number, z: number) => number,
  { spacing, tolerance }: { spacing: number; tolerance: number },
): Map<number, Map<number, number>> => {
  const rowFloorsMap = new Map<number, Map<number, number>>();
  const rowLandsMap = new Map<number, Map<number, number>>();
  const face = new Triangle();
  const normal = new Vector3();
  const corners = [face.a, face.b, face.c];
  const readLand = (column: number, row: number): number => {
    const lands = rowLandsMap.get(row) ?? new Map<number, number>();
    const land = lands.get(column) ?? getLandHeight(column * spacing, row * spacing);
    rowLandsMap.set(row, lands.set(column, land));
    return land;
  };
  for (const { geometry, matrices } of parts) {
    const { index } = geometry;
    const position = geometry.getAttribute("position");
    const cornerCount = index ? index.count : position.count;
    for (const matrix of matrices) {
      // A mirrored copy turns each face's corners the other way round, so they are read backwards to face as drawn
      const isMirrored = matrix.determinant() < 0;
      for (let first = 0; first < cornerCount; first += corners.length) {
        for (const [offset, corner] of corners.entries()) {
          const vertex = first + (isMirrored ? corners.length - 1 - offset : offset);
          corner.fromBufferAttribute(position, index ? index.getX(vertex) : vertex).applyMatrix4(matrix);
        }
        face.getNormal(normal);
        if (normal.y < FLOOR_UP_SHARE) continue;
        const [xs, zs] = [corners.map(({ x }) => x), corners.map(({ z }) => z)];
        const [lastColumn, lastRow] = [Math.floor(Math.max(...xs) / spacing), Math.floor(Math.max(...zs) / spacing)];
        // The face's plane solved for its height at a node
        const reach = normal.dot(face.a);
        for (let row = Math.ceil(Math.min(...zs) / spacing); row <= lastRow; row++)
          for (let column = Math.ceil(Math.min(...xs) / spacing); column <= lastColumn; column++) {
            const [x, z] = [column * spacing, row * spacing];
            const isOver = corners.every((corner, side) => {
              const next = corners[(side + 1) % corners.length] ?? corner;
              return (next.z - corner.z) * (x - corner.x) - (next.x - corner.x) * (z - corner.z) >= 0;
            });
            if (!isOver) continue;
            const height = (reach - normal.x * x - normal.z * z) / normal.y;
            const floors = rowFloorsMap.get(row) ?? new Map<number, number>();
            if (height >= (floors.get(column) ?? Infinity)) continue;
            // Never so where the land's height is not a number
            if (height > readLand(column, row) - tolerance) rowFloorsMap.set(row, floors.set(column, height));
          }
      }
    }
  }
  return rowFloorsMap;
};
