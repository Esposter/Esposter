import type { AuthoredCatalogueRegion } from "#src/models/world/AuthoredCatalogueRegion";
import type { CatalogueArea } from "#src/models/world/CatalogueArea";
import type { Except } from "type-fest";

// A region with what the game draws of its areas
export interface CatalogueRegion extends Except<AuthoredCatalogueRegion, "areas"> {
  areas: CatalogueArea[];
}
