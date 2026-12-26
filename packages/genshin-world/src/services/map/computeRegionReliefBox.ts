import type { CatalogueRegion } from "#src/models/world/CatalogueRegion";
import type { TerrainBounds } from "genshin-engine";

import { WorldLayer } from "#src/models/world/WorldLayer";
import { computeAreasBox } from "#src/services/map/computeAreasBox";
import { RELIEF_CELL_SIZE } from "#src/services/map/constants";

// The box a region's relief is drawn over: its surface areas', out to whole cells of the picture, and none for a region
// With no area drawn. The fit that paints it and the map that lays it both read it from here
export const computeRegionReliefBox = ({ areas }: Pick<CatalogueRegion, "areas">): TerrainBounds | undefined => {
  const box = computeAreasBox(areas.filter(({ layer }) => layer === WorldLayer.Surface));
  return (
    box && {
      maxX: Math.ceil(box.maxX / RELIEF_CELL_SIZE) * RELIEF_CELL_SIZE,
      maxZ: Math.ceil(box.maxZ / RELIEF_CELL_SIZE) * RELIEF_CELL_SIZE,
      minX: Math.floor(box.minX / RELIEF_CELL_SIZE) * RELIEF_CELL_SIZE,
      minZ: Math.floor(box.minZ / RELIEF_CELL_SIZE) * RELIEF_CELL_SIZE,
    }
  );
};
