import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";
import type { LoftSource } from "#src/models/genshinAssets/fit/LoftSource";
import type { Loft } from "genshin-engine";

import { fitSourceLofts } from "#src/services/genshinAssets/fit/fitSourceLofts";
import { parentPort, workerData } from "node:worker_threads";

// A thread of a region's lofts fit: its share's meshes fitted one after another, posted back together
const { directory, items }: FitShard<LoftSource> = workerData;
const meshLofts: [mesh: string, lofts: Loft[]][] = [];
for (const loftSource of items)
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so one
     mesh is fitted at a time and no two meshes' textures stack in memory */
  meshLofts.push([loftSource.mesh, await fitSourceLofts(directory, loftSource)]);
parentPort?.postMessage(meshLofts);
