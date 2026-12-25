import type { CatalogueRegion } from "#src/models/world/CatalogueRegion";
import type { GroundPoint } from "genshin-engine";

import { WorldLayer } from "#src/models/world/WorldLayer";

// The middle of a region's drawn areas on the surface, where the map is centred when the region is chosen, and none for
// A region with no area drawn
export const computeRegionCentre = ({ areas }: CatalogueRegion): GroundPoint | undefined => {
  const points = areas.filter(({ layer }) => layer === WorldLayer.Surface).flatMap(({ outline }) => outline);
  if (points.length === 0) return undefined;
  const xs = points.map(({ x }) => x);
  const zs = points.map(({ z }) => z);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 };
};
