import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { Loft } from "genshin-engine";

import { fitSourceLofts } from "#src/services/genshinAssets/fit/fitSourceLofts";
import { parentPort, workerData } from "node:worker_threads";

// A thread of a region's lofts fit: its share's parts fitted one after another, posted back together
const { directory, items }: FitShard<PartSource> = workerData;
const partLofts: [part: string, lofts: Loft[] | undefined][] = [];
for (const source of items) {
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so one
     mesh is fitted at a time and no two meshes' textures stack in memory */
  const lofts = await fitSourceLofts(directory, source);
  partLofts.push([source.part, lofts.length > 0 ? lofts : undefined]);
}
parentPort?.postMessage(partLofts);
