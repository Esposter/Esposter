import { withHiddenWindowFunction } from "#src/services/childProcess/withHiddenWindowFunction";
import { execFileSync as execFileSyncNode } from "node:child_process";

export const execFileSync: typeof execFileSyncNode = withHiddenWindowFunction(execFileSyncNode);
