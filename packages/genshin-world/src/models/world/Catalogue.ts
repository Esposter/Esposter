import type { CatalogueRegion } from "#src/models/world/CatalogueRegion";

// The catalogue as the world reads it: what people write of each region, area and subarea, with what the game draws
export interface Catalogue {
  regions: CatalogueRegion[];
}
