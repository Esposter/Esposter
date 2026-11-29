import { withHiddenWindowFunction } from "#src/services/childProcess/withHiddenWindowFunction";
import { spawnSync as spawnSyncNode } from "node:child_process";

export const spawnSync: typeof spawnSyncNode = withHiddenWindowFunction(spawnSyncNode);
