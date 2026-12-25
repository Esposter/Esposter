import type { WeaponModelShard } from "#src/models/genshinAssets/fit/WeaponModelShard";
import type { StatueStack } from "genshin-engine";

import { fitWeaponModel } from "#src/services/genshinAssets/fit/fitWeaponModel";
import { parentPort, workerData } from "node:worker_threads";

// The thread `runWeaponModelShard` starts: its shard's meshes fitted one after another, posted back together
const { assetDirectory, meshes }: WeaponModelShard = workerData;
const meshStacks: [mesh: string, stacks: StatueStack[]][] = [];
for (const mesh of meshes)
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so one
     mesh is fitted at a time and no two meshes' textures stack in memory */
  meshStacks.push([mesh, await fitWeaponModel(assetDirectory, mesh)]);
parentPort?.postMessage(meshStacks);
