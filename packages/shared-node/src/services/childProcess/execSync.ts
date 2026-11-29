import { withHiddenWindowFunction } from "#src/services/childProcess/withHiddenWindowFunction";
import { execSync as execSyncNode } from "node:child_process";

export const execSync: typeof execSyncNode = withHiddenWindowFunction(execSyncNode);
