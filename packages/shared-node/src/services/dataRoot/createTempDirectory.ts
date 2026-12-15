import { TEMP_ROOT } from "#src/services/dataRoot/constants";
import { mkdir, mkdtemp } from "node:fs/promises";
import { join } from "node:path";

// A new empty folder under the temp root, named from the prefix, which the caller removes when it is done
export const createTempDirectory = async (prefix: string): Promise<string> => {
  await mkdir(TEMP_ROOT, { recursive: true });
  return mkdtemp(join(TEMP_ROOT, prefix));
};
