import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";
import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { LandmarkPart } from "genshin-world/definitions";

import { fitSourceLofts } from "#src/services/genshinAssets/fit/fitSourceLofts";
import { fitSourceStacks } from "#src/services/genshinAssets/fit/fitSourceStacks";
import { parentPort, workerData } from "node:worker_threads";

// The landmarks that are buildings, a domain's doors: boxes a loft holds exactly, where a stack rounds them
const BUILT_MESH_REGEX = /_DungeonEntery_/u;
// A thread of the landmark parts' fit: its share's parts fitted one after another, posted back together, a building's
// As lofts and a sculpted one's as stacks, and a part whose fit draws nothing as none
const { directory, items }: FitShard<PartSource> = workerData;
const fittedParts: [part: string, fitted: LandmarkPart | undefined][] = [];
/* oxlint-disable sequential-loops/no-await-in-loop -- One device: a fit's compute holds the thread, so one mesh is
   fitted at a time and no two meshes' textures stack in memory */
for (const source of items)
  if (BUILT_MESH_REGEX.test(source.mesh)) {
    const lofts = await fitSourceLofts(directory, source);
    fittedParts.push([source.part, lofts.length > 0 ? { lofts } : undefined]);
  } else {
    const stacks = await fitSourceStacks(directory, source);
    fittedParts.push([source.part, stacks.length > 0 ? { stacks } : undefined]);
  }
/* oxlint-enable sequential-loops/no-await-in-loop */
parentPort?.postMessage(fittedParts);
