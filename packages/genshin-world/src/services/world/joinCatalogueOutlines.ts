import type { AuthoredCatalogue } from "#src/models/world/AuthoredCatalogue";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { CatalogueOutlines } from "#src/models/world/CatalogueOutlines";

import { AreaTerrainType } from "#src/models/world/AreaTerrainType";

// The catalogue people write with the outlines the game draws laid on it. An area or subarea the outlines leave out has
// None, and no kind of ground
export const joinCatalogueOutlines = (
  { regions }: AuthoredCatalogue,
  { areas: areaOutlines, subareas: subareaOutlines }: CatalogueOutlines,
): Catalogue => ({
  regions: regions.map((region) => ({
    ...region,
    areas: region.areas.map((area) => ({
      ...area,
      outline: areaOutlines[area.id] ?? [],
      subareas: area.subareas.map((subarea) => ({
        ...subarea,
        ...(subareaOutlines[subarea.id] ?? { areaTerrainType: AreaTerrainType.None, outlines: [] }),
      })),
    })),
  })),
});
