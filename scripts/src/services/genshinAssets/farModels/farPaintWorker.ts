import type { FarMatch } from "#src/models/genshinAssets/farModels/FarMatch";
import type { FarPaintSource } from "#src/models/genshinAssets/farModels/FarPaintSource";
import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";

import { createFarColourFinder } from "#src/services/genshinAssets/farModels/createFarColourFinder";
import { matchFarPaint } from "#src/services/genshinAssets/farModels/matchFarPaint";
import { readMeshPaint } from "#src/services/genshinAssets/fit/readMeshPaint";
import { parentPort, workerData } from "node:worker_threads";

// A thread of a region's far paint: its share's parts matched one after another, posted back together
const { directory, items }: FitShard<FarPaintSource> = workerData;
const partMatches: [part: string, matches: Record<string, FarMatch[]>][] = [];
const findFarColour = createFarColourFinder(items[0]?.farVertices ?? new Float32Array());
for (const { places, ...source } of items) {
  /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Bounded concurrency: one mesh's textures are held at
     a time on each thread */
  const paint = await readMeshPaint(directory, source);
  partMatches.push([source.part, matchFarPaint(paint, places, findFarColour)]);
}
parentPort?.postMessage(partMatches);
