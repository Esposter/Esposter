import type { ExcelWeaponRow } from "#src/models/genshinAssets/stats/ExcelWeaponRow";
import type { WeaponMeshMap } from "#src/models/genshinAssets/weapons/WeaponMeshMap";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { WEAPON_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { CAB_MAP_PATH, GENSHIN_ANIMESTUDIO_OPTIONS } from "#src/services/genshinAssets/shared/constants";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readSceneLayout } from "#src/services/genshinAssets/shared/readSceneLayout";
import { checkIsHeldWeaponMesh } from "#src/services/genshinAssets/weapons/checkIsHeldWeaponMesh";
import { MODEL_SUFFIX } from "#src/services/genshinAssets/weapons/constants";
import { getPrefabMeshMap } from "#src/services/genshinAssets/weapons/getPrefabMeshMap";
import { getPrefabNames } from "#src/services/genshinAssets/weapons/getPrefabNames";
import { getWeaponMeshMap } from "#src/services/genshinAssets/weapons/getWeaponMeshMap";
import { getWeaponTextureFolder } from "#src/services/genshinAssets/weapons/getWeaponTextureFolder";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { readIndexedAssets } from "#src/services/recreation/animeStudio/readIndexedAssets";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";

// Which held mesh each weapon row pairs with. A mesh named after the row's texture folder is that weapon's own. A
// Folder whose name the asset index gives no mesh is a weapon that wears another's, so its prefab is read for the mesh
// It draws, out of the dumped layouts of the blocks the index puts that prefab's animator in
export const readWeaponMeshMap = async (): Promise<WeaponMeshMap> => {
  const rows = readExcelTable<ExcelWeaponRow>(WEAPON_TABLE_NAME);
  const folders = [...new Set(rows.map(({ awakenTexture }) => getWeaponTextureFolder(awakenTexture)))].filter(Boolean);
  const prefabNames = new Set(folders.flatMap((folder) => getPrefabNames(folder)));
  const assets = await readIndexedAssets(
    (asset) => checkIsHeldWeaponMesh(asset) || (asset.type === AssetType.Animator && prefabNames.has(asset.name)),
    GENSHIN_ANIMESTUDIO_OPTIONS,
  );
  const heldMeshes = assets.filter((asset) => checkIsHeldWeaponMesh(asset));
  const meshNames = new Set(heldMeshes.map(({ name }) => name));
  const ownFolders = folders.filter((folder) => meshNames.has(`${folder}${MODEL_SUFFIX}`));
  const sharingFolders = folders.filter((folder) => !ownFolders.includes(folder));
  const sharingNames = new Set(sharingFolders.flatMap((folder) => getPrefabNames(folder)));
  const { layout: layoutDirectory } = getComponentDirectory(DerivedAssetComponent.Weapons);
  const blockDirectories = [
    ...new Set(
      assets
        .filter(({ name, type }) => type === AssetType.Animator && sharingNames.has(name))
        .map(({ block }) => join(layoutDirectory, basename(block, extname(block)), AssetType.GameObject)),
    ),
  ].filter((directory) => existsSync(directory));
  const prefabFiles = new Set<string>();
  /* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one block's folders are listed at a
     time, each naming up to thousands of dumps */
  for (const directory of blockDirectories)
    for (const file of await readdir(directory)) {
      const dumps = await readdir(join(directory, file));
      if (dumps.some((dump) => sharingNames.has(basename(dump, extname(dump))))) prefabFiles.add(file);
    }
  /* oxlint-enable sequential-loops/no-await-in-loop */
  const [sceneLayout, cabMap] = await Promise.all([
    readSceneLayout(layoutDirectory, (file) => prefabFiles.has(file)),
    readFile(CAB_MAP_PATH),
  ]);
  return getWeaponMeshMap(
    rows,
    new Map([
      ...ownFolders.map((folder): [string, string] => [folder, `${folder}${MODEL_SUFFIX}`]),
      ...getPrefabMeshMap(sharingFolders, sceneLayout, parseCabMap(cabMap), heldMeshes),
    ]),
  );
};
