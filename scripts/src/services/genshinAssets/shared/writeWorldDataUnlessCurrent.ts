import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { writeWorldData } from "#src/services/genshinAssets/shared/writeWorldData";
import { checkIsVouchedBy } from "#src/services/provenance/checkIsVouchedBy";
import { readFileProvenance } from "#src/services/provenance/readFileProvenance";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { writeJsonFile } from "#src/services/shared/writeJsonFile";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Writes one record of the world package's data. A record stamped with the install's game version is written only when
// Its data changes. One stamped with another version, or with no stamp, is restamped when its data is the same, since
// That compare vouches for it, and when the data changes its bytes are written and the stamp is left naming the older
// Version, so the readers keep refusing it. A dry run writes nothing. Returns the record's path
export const writeWorldDataUnlessCurrent = async (
  relativePath: string,
  data: unknown,
  { isDryRun = false }: { isDryRun?: boolean } = {},
): Promise<string> => {
  const path = join(WORLD_DATA_DIRECTORY, relativePath);
  if (isDryRun) return path;
  if (!existsSync(path)) {
    await writeWorldData(relativePath, data);
    return path;
  }
  const [stored, provenance, gameVersion] = await Promise.all([
    readFile(path, "utf8"),
    readFileProvenance(path),
    readGameVersion(),
  ]);
  const isChanged = JSON.stringify(parseMachineJson(stored)) !== JSON.stringify(data);
  if (checkIsVouchedBy(provenance, gameVersion)) {
    if (isChanged) await writeWorldData(relativePath, data);
  } else if (isChanged) writeJsonFile(path, data);
  else await writeWorldData(relativePath, data);
  return path;
};
