import { getPerformanceCoreCount } from "#src/services/genshinAssets/shared/getPerformanceCoreCount";
import { readAvailableGigabytes } from "#src/services/machine/readAvailableGigabytes";

// The AnimeStudio runs to have at once: one per performance core, as many as the available memory holds a run of the
// Size given for, and at least one. The memory is read once before any run starts, so the runs fit the machine as it
// Is rather than each waiting on a gauge for room the others are about to take. A gauge that cannot be read leaves the
// Cores as the bound
export const computeMemoryBoundedShardCount = async (runMemoryGigabytes: number): Promise<number> => {
  const coreCount = getPerformanceCoreCount();
  const availableGigabytes = await readAvailableGigabytes();
  if (availableGigabytes === undefined) return coreCount;
  return Math.max(1, Math.min(coreCount, Math.floor(availableGigabytes / runMemoryGigabytes)));
};
