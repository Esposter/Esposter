import type { DryRunOptions } from "#src/models/shared/DryRunOptions";

import { readGameVersion } from "#src/services/genshinAssets/shared/readGameVersion";
import { writeWorldData } from "#src/services/genshinAssets/shared/writeWorldData";
import { checkIsVouchedBy } from "#src/services/provenance/checkIsVouchedBy";
import { readFileProvenance } from "#src/services/provenance/readFileProvenance";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { writeJsonFile } from "#src/services/shared/writeJsonFile";
import { checkIsJumpKind, REGION_LANDMARKS_SUFFIX } from "genshin-world/definitions";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Writes one record of a region. A record stamped with the install's game version is written only when its data
// Changes. One stamped with another version, or with no stamp, is restamped when its data is the same, since that
// Compare vouches for it, and when the data changes its bytes are written and the stamp is left naming the older
// Version, so the readers keep refusing it
const writeRecordUnlessCurrent = async (relativePath: string, data: unknown, isDryRun: boolean): Promise<void> => {
  const path = join(WORLD_DATA_DIRECTORY, relativePath);
  if (isDryRun) return;
  if (!existsSync(path)) {
    await writeWorldData(relativePath, data);
    return;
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
};
// Writes a region's data file and the landmarks file beside it, which holds the region's jump landmarks and
// Nothing else. The world's start reads that file and no region's whole file. Every region file is written here, so the
// Landmarks file cannot drift from the data it is cut from. Returns the data file's path
export const writeRegionData = async (
  relativePath: string,
  data: { landmarks: { kind?: string }[] } & Record<string, unknown>,
  { isDryRun = false }: Partial<DryRunOptions> = {},
): Promise<string> => {
  const landmarks = { landmarks: data.landmarks.filter(({ kind }) => kind !== undefined && checkIsJumpKind(kind)) };
  await writeRecordUnlessCurrent(relativePath, data, isDryRun);
  await writeRecordUnlessCurrent(relativePath.replace(/\.json$/u, REGION_LANDMARKS_SUFFIX), landmarks, isDryRun);
  return join(WORLD_DATA_DIRECTORY, relativePath);
};
