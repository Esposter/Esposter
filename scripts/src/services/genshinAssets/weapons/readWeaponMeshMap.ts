import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";
import type { WeaponMeshMap } from "#src/models/genshinAssets/weapons/WeaponMeshMap";

import { WEAPON_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { checkIsHeldWeaponMesh } from "#src/services/genshinAssets/weapons/checkIsHeldWeaponMesh";
import { getWeaponMeshMap } from "#src/services/genshinAssets/weapons/getWeaponMeshMap";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";

// Which held mesh each weapon row pairs with, from the weapon table and the held meshes the asset index names
export const readWeaponMeshMap = async (): Promise<WeaponMeshMap> => {
  const assets = await readIndexedAssets(checkIsHeldWeaponMesh, GENSHIN_ANIMESTUDIO_OPTIONS);
  const rows = readExcelTable<ExcelWeaponRow>(WEAPON_TABLE_NAME);
  return getWeaponMeshMap(rows, new Set(assets.map(({ name }) => name)));
};
