import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { TerrainBounds } from "genshin-engine";

// The box round every outline of the areas, and none where no area is drawn
export const computeAreasBox = (areas: readonly Pick<CatalogueArea, "outline">[]): TerrainBounds | undefined => {
  const points = areas.flatMap(({ outline }) => outline);
  if (points.length === 0) return undefined;
  const xs = points.map(({ x }) => x);
  const zs = points.map(({ z }) => z);
  return { maxX: Math.max(...xs), maxZ: Math.max(...zs), minX: Math.min(...xs), minZ: Math.min(...zs) };
};
