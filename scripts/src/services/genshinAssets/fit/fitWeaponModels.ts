import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { StatueStack } from "genshin-engine";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { runFitShards } from "#src/services/genshinAssets/fit/runFitShards";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readWeaponMeshMap } from "#src/services/genshinAssets/weapons/readWeaponMeshMap";
import { GameDataset } from "genshin-world/definitions";

// Every weapon's held mesh as the statue kit's stacks, each weapon an entry of one index by its row's id, so a screen
// Fetches the one blade it draws. Weapons sharing a mesh and its textures share its record
export const fitWeaponModels = async (): Promise<GameDataBuild> => {
  const { assets } = getComponentDirectory(DerivedAssetComponent.Weapons);
  const { weaponIdMeshMap } = await readWeaponMeshMap();
  // Two weapons sharing a mesh wear their own textures on it, so what is fitted is a folder's textures on its mesh
  const weaponMeshes = [
    ...new Map(Object.values(weaponIdMeshMap).map((weaponMesh) => [weaponMesh.folder, weaponMesh])).values(),
  ];
  const folderStacksMap = new Map(
    await runFitShards<[folder: string, stacks: StatueStack[]]>(
      new URL("weaponModelWorker.ts", import.meta.url),
      assets,
      weaponMeshes,
    ),
  );
  const stacks = [...folderStacksMap.values()].flat();
  return {
    indexes: {
      [`${GameDataset.WeaponShapes}/models`]: Object.fromEntries(
        Object.entries(weaponIdMeshMap).map(([id, { folder }]) => [id, { stacks: folderStacksMap.get(folder) ?? [] }]),
      ),
    },
    notes: [
      `${Object.keys(weaponIdMeshMap).length} weapons drawn as ${weaponMeshes.length} painted meshes: ${stacks.length} stacks of ${stacks.reduce((sum, { sections }) => sum + sections.length, 0)} sections`,
    ],
    objects: {},
  };
};
