import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { getPrefabStemVariants } from "#src/services/genshinAssets/world/getPrefabStemVariants";

// The meshes that may lead to each of the named prefabs, each given under the prefab's name beside its own: the mesh of
// The prefab's own name, and those of its parts, since a prefab made of parts has no mesh named as it is
export const namePrefabMeshes = (
  meshes: readonly IndexedAsset[],
  prefabNames: ReadonlySet<string>,
): ({ meshName: string } & IndexedAsset)[] =>
  meshes.flatMap((mesh) =>
    [...getPrefabStemVariants(mesh.name)]
      .filter((name) => prefabNames.has(name))
      .map((name) => ({ ...mesh, meshName: mesh.name, name })),
  );
