import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { readVouchedFileProvenance } from "#src/services/provenance/readVouchedFileProvenance";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A fitted record of the world package's, read as text once its sidecar stamp names the install's game version
export const readWorldRecord = async (relativePath: string): Promise<string> => {
  const path = join(WORLD_DATA_DIRECTORY, relativePath);
  await readVouchedFileProvenance(path, await readGameVersion());
  return readFile(path, "utf8");
};
// A fitted record as text for a command about to rewrite it, whose stamp may name an older game version: the rewrite
// Stamps the record with the install's, so the older stamp is the one thing it replaces
export const readWorldRecordToRewrite = (relativePath: string): Promise<string> =>
  readFile(join(WORLD_DATA_DIRECTORY, relativePath), "utf8");
