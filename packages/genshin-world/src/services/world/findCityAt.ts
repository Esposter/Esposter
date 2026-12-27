import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { CatalogueSubarea } from "#src/models/world/CatalogueSubarea";

import { AreaTerrainType } from "#src/models/world/AreaTerrainType";
import { findSubareaAt } from "#src/services/world/findSubareaAt";

// The city a place in an area stands in: the first subarea the game files as a city whose outline holds it, and none
// Where no city's outline does
export const findCityAt = ({ subareas }: CatalogueArea, x: number, z: number): CatalogueSubarea | undefined =>
  findSubareaAt(
    subareas.filter(({ areaTerrainType }) => areaTerrainType === AreaTerrainType.City),
    x,
    z,
  );
