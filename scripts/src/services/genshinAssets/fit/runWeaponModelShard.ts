import type { WeaponModelShard } from "#src/models/genshinAssets/fit/WeaponModelShard";
import type { StatueStack } from "genshin-engine";

import { once } from "node:events";
import { Worker } from "node:worker_threads";

// A shard of the held meshes fitted on a thread of its own, each mesh with its stacks. A mesh that fails to fit rejects
// With its error, which `once` raises from the worker's `error` event
export const runWeaponModelShard = async (
  shard: WeaponModelShard,
): Promise<[mesh: string, stacks: StatueStack[]][]> => {
  const worker = new Worker(new URL("weaponModelWorker.ts", import.meta.url), { workerData: shard });
  const [meshStacks] = await once(worker, "message");
  return meshStacks;
};
