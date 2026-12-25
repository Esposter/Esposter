import type { GameDataBuild } from "#src/models/shared/GameDataBuild";
import type { StatueStack } from "genshin-engine";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { fitWeaponModel } from "#src/services/genshinAssets/fit/fitWeaponModel";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { readWeaponMeshMap } from "#src/services/genshinAssets/weapons/readWeaponMeshMap";
import { GameDataset } from "genshin-world/definitions";

// Every weapon's held mesh as the statue kit's stacks, each weapon an entry of one index by its row's id, so a screen
// Fetches the one blade it draws. Weapons sharing a mesh share its record
export const fitWeaponModels = async (): Promise<GameDataBuild> => {
  const { assets } = getComponentDirectory(DerivedAssetComponent.Weapons);
  const { weaponIdMeshMap } = await readWeaponMeshMap();
  const meshStacksMap = new Map<string, StatueStack[]>();
  for (const mesh of new Set(Object.values(weaponIdMeshMap)))
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so
       one mesh is fitted at a time and no two meshes' textures stack in memory */
    meshStacksMap.set(mesh, await fitWeaponModel(assets, mesh));
  const stacks = [...meshStacksMap.values()].flat();
  return {
    indexes: {
      [`${GameDataset.WeaponShapes}/models`]: Object.fromEntries(
        Object.entries(weaponIdMeshMap).map(([id, mesh]) => [id, { stacks: meshStacksMap.get(mesh) ?? [] }]),
      ),
    },
    notes: [
      `${Object.keys(weaponIdMeshMap).length} weapons drawn from ${meshStacksMap.size} meshes: ${stacks.length} stacks of ${stacks.reduce((sum, { sections }) => sum + sections.length, 0)} sections`,
    ],
    objects: {},
  };
};
