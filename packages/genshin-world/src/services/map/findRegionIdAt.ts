import type { RegionId } from "#src/models/shared/RegionId";
import type { Catalogue } from "#src/models/world/Catalogue";

import { findAreaAt } from "#src/services/map/findAreaAt";

// The id of the region a point stands in: the region holding the area whose outline holds the point, and "" where no
// Area's outline does, as an area's subregion is "" for none
export const findRegionIdAt = (catalogue: Catalogue, x: number, z: number): "" | RegionId => {
  const area = findAreaAt(catalogue, x, z);
  return catalogue.regions.find(({ areas }) => area !== undefined && areas.includes(area))?.id ?? "";
};
