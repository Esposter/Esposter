import type { RunTask } from "#vite/models/RunTask";

import { AUTO_TRACKED_PATTERNS } from "#vite/services/constants";

// A file a task reads and also rewrites is traced like any other input and restored from the outputs on a hit
export const TRACED_CACHE: NonNullable<RunTask["cache"]> = {
  input: AUTO_TRACKED_PATTERNS,
  output: AUTO_TRACKED_PATTERNS,
};

export const createTask = (command: string): RunTask => ({ cache: TRACED_CACHE, command });
