import { TreeSpecies } from "#src/models/world/TreeSpecies";
import { createTreeGeometryCache } from "#src/services/world/createTreeGeometryCache";
import { describe, expect, test } from "vitest";

describe(createTreeGeometryCache, () => {
  test("the oak's geometry is built once for its landmark and its impostor", () => {
    expect.hasAssertions();

    const treeSpeciesOptionsMap = {
      [TreeSpecies.GreatOak]: { cardSize: 2.5, clusters: [], leafAreaScale: 3, limbs: [], roots: [], seed: 0 },
    };
    const treeGeometryCache = createTreeGeometryCache(treeSpeciesOptionsMap);
    const landmarkGeometry = treeGeometryCache.get(TreeSpecies.GreatOak);

    expect(treeGeometryCache.get(TreeSpecies.GreatOak)).toBe(landmarkGeometry);
  });
});
