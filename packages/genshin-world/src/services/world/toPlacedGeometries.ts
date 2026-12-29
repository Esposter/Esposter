import type { PlacedLofts } from "#src/models/world/PlacedLofts";
import type { PlacedGeometry } from "genshin-engine";

import { PartLight } from "#src/models/world/PartLight";
import { toMatrices } from "#src/services/world/toMatrices";
import { createLoftSurfaceGeometry } from "genshin-engine";

// Placed lofts as the geometry of each and the places it stands, by the light they give off
export const toPlacedGeometries = (placedLofts: readonly PlacedLofts[]): Record<PartLight, PlacedGeometry[]> => {
  const placedGeometries: Record<PartLight, PlacedGeometry[]> = {
    [PartLight.Glowing]: [],
    [PartLight.Plain]: [],
    [PartLight.Shining]: [],
  };
  for (const { isPassable, light, matrices, surface } of placedLofts)
    placedGeometries[light].push({
      geometry: createLoftSurfaceGeometry(surface),
      isPassable,
      matrices: toMatrices(matrices),
    });
  return placedGeometries;
};
