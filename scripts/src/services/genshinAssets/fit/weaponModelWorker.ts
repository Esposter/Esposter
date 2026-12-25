import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";
import type { WeaponMesh } from "#src/models/genshinAssets/weapons/WeaponMeshMap";
import type { StatueStack } from "genshin-engine";

import { fitWeaponModel } from "#src/services/genshinAssets/fit/fitWeaponModel";
import { parentPort, workerData } from "node:worker_threads";

// A thread of the held meshes' fit: its share's meshes fitted one after another, posted back together
const { directory, items }: FitShard<WeaponMesh> = workerData;
const folderStacks: [folder: string, stacks: StatueStack[]][] = [];
for (const weaponMesh of items)
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so one
     mesh is fitted at a time and no two meshes' textures stack in memory */
  folderStacks.push([weaponMesh.folder, await fitWeaponModel(directory, weaponMesh)]);
parentPort?.postMessage(folderStacks);
