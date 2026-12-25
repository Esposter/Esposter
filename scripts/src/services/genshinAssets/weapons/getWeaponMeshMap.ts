import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";
import type { WeaponMesh, WeaponMeshMap } from "#src/models/genshinAssets/weapons/WeaponMeshMap";

import { getWeaponTextureFolder } from "#src/services/genshinAssets/weapons/getWeaponTextureFolder";

// Each weapon row paired with the held mesh its texture folder's prefab draws. A row whose folder has no mesh, or that
// Names no folder, is recorded with none: a name guessed from the weapon's own name would pick the wrong blade
export const getWeaponMeshMap = (
  rows: readonly Pick<ExcelWeaponRow, "awakenTexture" | "id">[],
  folderMeshMap: ReadonlyMap<string, string>,
): WeaponMeshMap => {
  const weaponIdMeshMap: Record<string, WeaponMesh> = {};
  const weaponIdsWithoutMesh: number[] = [];
  for (const { awakenTexture, id } of rows) {
    const folder = getWeaponTextureFolder(awakenTexture);
    const mesh = folderMeshMap.get(folder);
    if (mesh) weaponIdMeshMap[id] = { folder, mesh };
    else weaponIdsWithoutMesh.push(id);
  }
  return { weaponIdMeshMap, weaponIdsWithoutMesh };
};
