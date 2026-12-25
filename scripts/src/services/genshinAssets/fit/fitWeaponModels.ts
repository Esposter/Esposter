import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { runWeaponModelShard } from "#src/services/genshinAssets/fit/runWeaponModelShard";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { getPerformanceCoreCount } from "#src/services/genshinAssets/shared/getPerformanceCoreCount";
import { readWeaponMeshMap } from "#src/services/genshinAssets/weapons/readWeaponMeshMap";
import { GameDataset } from "genshin-world/definitions";

// Every weapon's held mesh as the statue kit's stacks, each weapon an entry of one index by its row's id, so a screen
// Fetches the one blade it draws. Weapons sharing a mesh share its record. A mesh takes seconds and none reads another,
// So they are dealt out over the machine's performance cores, a thread each
export const fitWeaponModels = async (): Promise<GameDataBuild> => {
  const { assets } = getComponentDirectory(DerivedAssetComponent.Weapons);
  const { weaponIdMeshMap } = await readWeaponMeshMap();
  const meshes = [...new Set(Object.values(weaponIdMeshMap))];
  const shardCount = getPerformanceCoreCount();
  const shards = await Promise.all(
    Array.from({ length: shardCount }, (_shard, shard) =>
      runWeaponModelShard({
        assetDirectory: assets,
        meshes: meshes.filter((_mesh, index) => index % shardCount === shard),
      }),
    ),
  );
  const meshStacksMap = new Map(shards.flat());
  const stacks = [...meshStacksMap.values()].flat();
  return {
    indexes: {
      [`${GameDataset.WeaponShapes}/models`]: Object.fromEntries(
        Object.entries(weaponIdMeshMap).map(([id, mesh]) => [id, { stacks: meshStacksMap.get(mesh) ?? [] }]),
      ),
    },
    notes: [
      `${Object.keys(weaponIdMeshMap).length} weapons drawn from ${meshes.length} meshes: ${stacks.length} stacks of ${stacks.reduce((sum, { sections }) => sum + sections.length, 0)} sections`,
    ],
    objects: {},
  };
};
