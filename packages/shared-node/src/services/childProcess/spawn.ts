import { withHiddenWindowFunction } from "#src/services/childProcess/withHiddenWindowFunction";
import { spawn as spawnNode } from "node:child_process";

export const spawn: typeof spawnNode = withHiddenWindowFunction(spawnNode);
