import type { AuthoredCatalogueArea } from "#src/models/world/AuthoredCatalogueArea";
import type { CatalogueSubarea } from "#src/models/world/CatalogueSubarea";
import type { GroundPoint } from "genshin-engine";
import type { Except } from "type-fest";

// An area with what the game draws of it: its outline, the game's own polygon, empty where the game's open world holds
// None, as for an area on a map of its own
export interface CatalogueArea extends Except<AuthoredCatalogueArea, "subareas"> {
  outline: GroundPoint[];
  subareas: CatalogueSubarea[];
}
