import type { TreeGeometryCache } from "#src/models/world/TreeGeometryCache";
import type { TreeSpecies } from "#src/models/world/TreeSpecies";
import type { TreeGeometry, TreeOptions } from "genshin-engine";

import { createTreeGeometry } from "genshin-engine";

// Each species' geometry built from its options the first time it is asked for, so a landmark and the impostor the
// Placed trees bake draw the one geometry rather than two, and the cache is the one owner that disposes it
export const createTreeGeometryCache = (treeSpeciesOptionsMap: Record<TreeSpecies, TreeOptions>): TreeGeometryCache => {
  const treeSpeciesGeometryMap = new Map<TreeSpecies, TreeGeometry>();
  return {
    dispose: () => {
      for (const { branchGeometry, leafGeometry } of treeSpeciesGeometryMap.values()) {
        branchGeometry.dispose();
        leafGeometry.dispose();
      }
    },
    get: (species) => {
      let geometry = treeSpeciesGeometryMap.get(species);
      if (!geometry) {
        geometry = createTreeGeometry(treeSpeciesOptionsMap[species]);
        treeSpeciesGeometryMap.set(species, geometry);
      }
      return geometry;
    },
  };
};
