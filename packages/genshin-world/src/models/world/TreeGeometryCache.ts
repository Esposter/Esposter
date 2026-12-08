import type { TreeSpecies } from "#src/models/world/TreeSpecies";
import type { TreeGeometry } from "genshin-engine";

// Each species' branch and leaf geometry, handed to every user of the species, which the cache disposes once
export interface TreeGeometryCache {
  dispose: () => void;
  get: (species: TreeSpecies) => TreeGeometry;
}
