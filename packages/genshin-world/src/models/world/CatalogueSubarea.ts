import type { AreaTerrainType } from "#src/models/world/AreaTerrainType";
import type { AuthoredCatalogueSubarea } from "#src/models/world/AuthoredCatalogueSubarea";
import type { GroundPoint } from "genshin-engine";

// A subarea with what the game draws of it. Its outlines are the game's own, one for each level-two area of its name
// The game draws, which it splits some places into (Sumeru City's lower and upper town), none where it draws none, and
// Its terrain the kind of ground the game files it under, a city's among them
export interface CatalogueSubarea extends AuthoredCatalogueSubarea {
  areaTerrainType: AreaTerrainType;
  outlines: GroundPoint[][];
}
