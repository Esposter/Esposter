import type { SceneLayout } from "#src/models/genshinAssets/shared/SceneLayout";
import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";
import type { IndexedAsset } from "#src/models/recreation/animeStudio/IndexedAsset";

import { findHierarchyRoot } from "#src/services/genshinAssets/shared/findHierarchyRoot";
import { resolveObjectPointer } from "#src/services/genshinAssets/shared/resolveObjectPointer";
import { toObjectKey } from "#src/services/genshinAssets/shared/toObjectKey";
import { getPrefabNames } from "#src/services/genshinAssets/weapons/getPrefabNames";
import { toBlockPathKey } from "#src/services/genshinAssets/weapons/toBlockPathKey";

// The held mesh each weapon's prefab draws, by its texture folder, under whichever weapon's name the mesh was made for.
// The prefab is found by its root, named by the folder with or without the model's suffix: the object under it that
// Draws the mesh is not always named by the folder
export const getPrefabMeshMap = (
  folders: readonly string[],
  { gameObjectDrawingMap, objects }: Pick<SceneLayout, "gameObjectDrawingMap" | "objects">,
  cabMap: ReadonlyMap<string, CabEntry>,
  heldMeshes: readonly Pick<IndexedAsset, "block" | "name" | "pathId">[],
): Map<string, string> => {
  const heldNameMap = new Map(heldMeshes.map((mesh) => [toBlockPathKey(mesh), mesh.name]));
  const objectMap = new Map(objects.map((object) => [toObjectKey(object.file, object.transformId), object]));
  const rootFolderMap = new Map(
    folders.flatMap((folder) => getPrefabNames(folder).map((name): [string, string] => [name, folder])),
  );
  const folderMeshMap = new Map<string, string>();
  for (const object of objects) {
    const folder = rootFolderMap.get(findHierarchyRoot(objectMap, object).name);
    if (!folder) continue;
    for (const pointer of gameObjectDrawingMap.get(toObjectKey(object.file, object.gameObjectId))?.pointers ?? []) {
      const resolved = resolveObjectPointer(cabMap, object.file, pointer);
      const mesh = resolved && heldNameMap.get(toBlockPathKey(resolved));
      if (mesh) folderMeshMap.set(folder, mesh);
    }
  }
  return folderMeshMap;
};
