import type { SceneLayout } from "#src/models/genshinAssets/shared/SceneLayout";
import type { SceneObject } from "#src/models/genshinAssets/shared/SceneObject";
import type { WeaponRootDerivation } from "#src/models/genshinAssets/weapons/WeaponRootDerivation";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";
import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { findHierarchyRoot } from "#src/services/genshinAssets/shared/findHierarchyRoot";
import { resolveObjectPointer } from "#src/services/genshinAssets/shared/resolveObjectPointer";
import { toObjectKey } from "#src/services/genshinAssets/shared/toObjectKey";
import { toBlockPathKey } from "#src/services/genshinAssets/weapons/toBlockPathKey";
import { getOrCreate, takeOne } from "@esposter/shared";

// The smallest prefab drawing each held mesh, as its root game object, read from the dumped layouts: a drawing's mesh
// Pointer is resolved through its own file to the block and path ID the asset index names the mesh by, and the object
// Is walked up its parents to the one with none. A cutscene or a stage a weapon stands in draws its mesh too, under a
// Root holding thousands of objects that are no weapon's, so of the roots drawing a mesh the one holding the fewest
// Objects is taken. A root is named by its block, its game object's name and path ID, as a component's roots are, and a
// Root whose file the CAB map does not know has no block to be named by, so the meshes under it count as unreached.
// Each held mesh no root reaches is returned beside them, as it was given
export const deriveWeaponRoots = <THeldMesh extends Pick<IndexedAsset, "block" | "pathId">>(
  { gameObjectDrawingMap, objects }: Pick<SceneLayout, "gameObjectDrawingMap" | "objects">,
  cabMap: ReadonlyMap<string, CabEntry>,
  heldMeshes: readonly THeldMesh[],
): WeaponRootDerivation<THeldMesh> => {
  const heldKeys = new Set(heldMeshes.map((mesh) => toBlockPathKey(mesh)));
  const objectMap = new Map(objects.map((object) => [toObjectKey(object.file, object.transformId), object]));
  const rootObjectCountMap = new Map<SceneObject, number>();
  const meshRootsMap = new Map<string, Set<SceneObject>>();
  for (const object of objects) {
    const root = findHierarchyRoot(objectMap, object);
    rootObjectCountMap.set(root, (rootObjectCountMap.get(root) ?? 0) + 1);
    if (!cabMap.has(root.file)) continue;
    for (const pointer of gameObjectDrawingMap.get(toObjectKey(object.file, object.gameObjectId))?.pointers ?? []) {
      const resolved = resolveObjectPointer(cabMap, object.file, pointer);
      if (!resolved) continue;
      const meshKey = toBlockPathKey(resolved);
      if (heldKeys.has(meshKey)) getOrCreate(meshRootsMap, meshKey, () => new Set()).add(root);
    }
  }
  const smallestRoots = new Set(
    Array.from(meshRootsMap.values(), (roots) =>
      takeOne(
        [...roots].toSorted(
          (firstRoot, secondRoot) =>
            (rootObjectCountMap.get(firstRoot) ?? 0) - (rootObjectCountMap.get(secondRoot) ?? 0) ||
            firstRoot.gameObjectId.localeCompare(secondRoot.gameObjectId),
        ),
      ),
    ),
  );
  return {
    roots: [...smallestRoots]
      .flatMap(({ file, gameObjectId, name }) => {
        const block = cabMap.get(file)?.block;
        return block ? [{ block, name, pathId: gameObjectId }] : [];
      })
      .toSorted(
        (firstRoot, secondRoot) =>
          firstRoot.block.localeCompare(secondRoot.block) ||
          firstRoot.name.localeCompare(secondRoot.name) ||
          firstRoot.pathId.localeCompare(secondRoot.pathId),
      ),
    unreachedMeshes: heldMeshes.filter((mesh) => !meshRootsMap.has(toBlockPathKey(mesh))),
  };
};
