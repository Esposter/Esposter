import type { Catalogue } from "#src/models/world/Catalogue";
import type { CatalogueArea } from "#src/models/world/CatalogueArea";

import { computePointsBox } from "#src/services/map/computePointsBox";
import { fileByCell } from "genshin-engine";
import { computeOutlineDistance } from "genshin-engine/pure";

// Finds the area a point stands in as `findAreaAt` does, for a reader of thousands of points, since each point reads
// Only the areas whose bounds cover the cell it stands in
export const createAreaFinder = (catalogue: Catalogue): ((x: number, z: number) => CatalogueArea | undefined) => {
  const areas = catalogue.regions.flatMap((region) => region.areas).filter(({ outline }) => outline.length > 0);
  const getAreas = fileByCell(areas, ({ outline }) => computePointsBox(outline));
  return (x, z) => getAreas(x, z).find(({ outline }) => computeOutlineDistance(outline, x, z) === 0);
};
