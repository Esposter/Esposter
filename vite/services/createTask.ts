import type { CachePattern } from "#vite/models/CachePattern";
import type { RunTask } from "#vite/models/RunTask";

import { AUTO_TRACKED_PATTERNS } from "#vite/services/constants";

// A file a task reads and also rewrites is traced like any other input and restored from the outputs on a hit
export const createTask = (command: string, output: CachePattern[] = AUTO_TRACKED_PATTERNS): RunTask => ({
  cache: { input: AUTO_TRACKED_PATTERNS, output },
  command,
});
