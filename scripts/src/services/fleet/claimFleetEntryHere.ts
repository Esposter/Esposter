import type { ClaimHolder } from "#src/models/fleet/ClaimHolder";

import { claimFleetEntry } from "#src/services/fleet/claimFleetEntry";
import { readMachineLoad } from "#src/services/fleet/readMachineLoad";
import { readRequiredMachineProfile } from "#src/services/fleet/readRequiredMachineProfile";
import { requireFleetWorker } from "#src/services/fleet/requireFleetWorker";

// Takes `entry` for the worker given on this machine, its load sampled as the claim records it, and returns the holder
// It claimed as with the outcome of `claimFleetEntry`
export const claimFleetEntryHere = async (
  entry: string,
  worker: string,
): Promise<{ holder: ClaimHolder } & ReturnType<typeof claimFleetEntry>> => {
  const profile = readRequiredMachineProfile();
  const holder: ClaimHolder = { machine: profile.id, worker: requireFleetWorker(worker) };
  const load = await readMachineLoad();
  return { holder, ...claimFleetEntry(entry, holder, load) };
};
