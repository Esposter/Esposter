import type { CatalogueRegion } from "#src/models/world/CatalogueRegion";
import type { GroundPoint } from "genshin-engine";

import { WorldLayer } from "#src/models/world/WorldLayer";
import { computeAreasBox } from "#src/services/map/computeAreasBox";

// The middle of a region's drawn areas on the surface, where the map is centred when the region is chosen, and none for
// A region with no area drawn
export const computeRegionCentre = ({ areas }: CatalogueRegion): GroundPoint | undefined => {
  const box = computeAreasBox(areas.filter(({ layer }) => layer === WorldLayer.Surface));
  return box && { x: (box.minX + box.maxX) / 2, z: (box.minZ + box.maxZ) / 2 };
};
