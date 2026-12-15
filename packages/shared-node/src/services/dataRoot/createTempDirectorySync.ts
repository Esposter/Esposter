import { TEMP_ROOT } from "#src/services/dataRoot/constants";
import { mkdirSync, mkdtempSync } from "node:fs";
import { join } from "node:path";

// The synchronous form of `createTempDirectory`, for a caller that cannot await
export const createTempDirectorySync = (prefix: string): string => {
  mkdirSync(TEMP_ROOT, { recursive: true });
  return mkdtempSync(join(TEMP_ROOT, prefix));
};
