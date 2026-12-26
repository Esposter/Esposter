import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { TerrainBounds } from "genshin-engine";

import { computePointsBox } from "#src/services/map/computePointsBox";

// The box round every outline of the areas, and none where no area is drawn
export const computeAreasBox = (areas: readonly Pick<CatalogueArea, "outline">[]): TerrainBounds | undefined => {
  const points = areas.flatMap(({ outline }) => outline);
  return points.length > 0 ? computePointsBox(points) : undefined;
};
