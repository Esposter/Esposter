import type { DryRunOptions } from "#src/models/shared/DryRunOptions";

import { writeWorldDataUnlessCurrent } from "#src/services/genshinAssets/shared/writeWorldDataUnlessCurrent";
import { WORLD_DATA_DIRECTORY } from "#src/services/shared/constants";
import { checkIsJumpKind, REGION_LANDMARKS_SUFFIX } from "genshin-world/definitions";
import { join } from "node:path";

// Writes a region's data file and the landmarks file beside it, which holds the region's jump landmarks and
// Nothing else. The world's start reads that file and no region's whole file. Every region file is written here, so the
// Landmarks file cannot drift from the data it is cut from. Returns the data file's path
export const writeRegionData = async (
  relativePath: string,
  data: { landmarks: { kind?: string }[] } & Record<string, unknown>,
  { isDryRun = false }: Partial<DryRunOptions> = {},
): Promise<string> => {
  const landmarks = { landmarks: data.landmarks.filter(({ kind }) => kind !== undefined && checkIsJumpKind(kind)) };
  await writeWorldDataUnlessCurrent(relativePath, data, { isDryRun });
  await writeWorldDataUnlessCurrent(relativePath.replace(/\.json$/u, REGION_LANDMARKS_SUFFIX), landmarks, { isDryRun });
  return join(WORLD_DATA_DIRECTORY, relativePath);
};
