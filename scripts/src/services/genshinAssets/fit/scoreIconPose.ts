import type { IconGrid } from "#src/models/genshinAssets/fit/IconGrid";
import type { MeshPose } from "#src/models/genshinAssets/fit/MeshPose";
import type { PaintedMesh } from "#src/models/genshinAssets/fit/PaintedMesh";

import { projectMesh } from "#src/services/genshinAssets/fit/projectMesh";
import { WEAPON_ICON_COLOUR_WEIGHT } from "#src/services/genshinAssets/weapons/constants";

// How well a posed mesh stands where an icon does: the share of the cells either covers that both do, less how far the
// Two's colours lie apart on the cells they share, which tells a weapon's front from its back where the outline cannot
export const scoreIconPose = (mesh: PaintedMesh, pose: MeshPose, icon: IconGrid): number => {
  const nearestFaces = projectMesh(mesh, pose, icon.cells);
  let eitherCount = 0;
  let sharedCount = 0;
  let distance = 0;
  for (const [cell, face] of nearestFaces.entries()) {
    const isCovered = icon.covered[cell] === 1;
    if (!isCovered && face < 0) continue;
    eitherCount++;
    if (!isCovered || face < 0) continue;
    sharedCount++;
    for (let channel = 0; channel < 3; channel++)
      distance += Math.abs((mesh.colours[face * 3 + channel] ?? 0) - (icon.colours[cell * 3 + channel] ?? 0)) / 3;
  }
  return sharedCount === 0 ? 0 : sharedCount / eitherCount - (distance / sharedCount) * WEAPON_ICON_COLOUR_WEIGHT;
};
