import type { FitShard } from "#src/models/genshinAssets/fit/FitShard";

import { getPerformanceCoreCount } from "#src/services/genshinAssets/shared/getPerformanceCoreCount";
import { once } from "node:events";
import { Worker } from "node:worker_threads";

// Items no two of which read each other, dealt out over the machine's performance cores, a thread of the worker file
// Each, every worker posting its share's results back together. An item that fails to fit rejects with its error, which
// `once` raises from the worker's `error` event
export const runFitShards = async <TResult>(
  workerUrl: URL,
  directory: string,
  items: readonly unknown[],
): Promise<TResult[]> => {
  const shardCount = Math.min(getPerformanceCoreCount(), items.length);
  const shards = await Promise.all(
    Array.from({ length: shardCount }, async (_shard, shard): Promise<TResult[]> => {
      const workerData: FitShard<unknown> = {
        directory,
        items: items.filter((_item, index) => index % shardCount === shard),
      };
      const [results] = await once(new Worker(workerUrl, { workerData }), "message");
      return results;
    }),
  );
  return shards.flat();
};
