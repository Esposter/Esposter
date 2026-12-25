import type { IconGrid } from "#src/models/genshinAssets/fit/IconGrid";
import type { MeshPose } from "#src/models/genshinAssets/fit/MeshPose";
import type { PaintedMesh } from "#src/models/genshinAssets/fit/PaintedMesh";
import type { Vector } from "#src/models/shared/Vector";

import { projectMesh } from "#src/services/genshinAssets/fit/projectMesh";

// The colour of each cell an icon covers, by the cell: the posed mesh's where it stands there, and elsewhere the colour
// Of the nearest covered cell it does stand in. None where the mesh misses the icon altogether
export const colourIconCells = (
  mesh: PaintedMesh,
  pose: MeshPose,
  { cells, covered }: IconGrid,
): Map<number, Vector> => {
  const cellColourMap = new Map<number, Vector>();
  const missed: number[] = [];
  for (const [cell, face] of projectMesh(mesh, pose, cells).entries()) {
    if (covered[cell] !== 1) continue;
    if (face < 0) missed.push(cell);
    else {
      const [red = 0, green = 0, blue = 0] = mesh.colours.subarray(face * 3, face * 3 + 3);
      cellColourMap.set(cell, [red, green, blue]);
    }
  }
  const drawn = [...cellColourMap];
  for (const cell of missed) {
    let nearest: { colour: Vector; distance: number } | undefined;
    for (const [other, colour] of drawn) {
      const distance = Math.hypot(
        (other % cells) - (cell % cells),
        Math.floor(other / cells) - Math.floor(cell / cells),
      );
      if (distance < (nearest?.distance ?? Infinity)) nearest = { colour, distance };
    }
    if (nearest) cellColourMap.set(cell, nearest.colour);
  }
  return cellColourMap;
};
