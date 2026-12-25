import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { readWeaponMeshMap } from "#src/services/genshinAssets/weapons/readWeaponMeshMap";
import { GameDataset } from "genshin-world/definitions";

// Which held mesh each weapon row pairs with, published as one record by the row's id. The rows with none are counted
// In the notes
export const fitWeaponMeshMap = async (): Promise<GameDataBuild> => {
  const weaponMeshMap = await readWeaponMeshMap();
  return {
    notes: [
      `${Object.keys(weaponMeshMap.weaponIdMeshMap).length} weapon rows pair with a held mesh, ${weaponMeshMap.weaponIdsWithoutMesh.length} have none`,
    ],
    objects: { [`${GameDataset.WeaponShapes}/meshMap`]: weaponMeshMap },
  };
};
