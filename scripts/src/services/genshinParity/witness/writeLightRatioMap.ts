import { COMPARISONS_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// A reference's light ratio map written as a PNG into the comparisons folder. Returns the file's path
export const writeLightRatioMap = async (referenceId: string, ratioMap: Buffer): Promise<string> => {
  await mkdir(COMPARISONS_DIRECTORY, { recursive: true });
  const ratioMapPath = join(COMPARISONS_DIRECTORY, `${referenceId}-light.png`);
  await writeFile(ratioMapPath, ratioMap);
  return ratioMapPath;
};
