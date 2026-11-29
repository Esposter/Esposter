import type { FleetEntry } from "#src/models/fleet/FleetEntry";
import type { FleetEntryKind } from "#src/models/fleet/FleetEntryKind";

import { ClaimAttempt } from "#src/models/fleet/ClaimAttempt";
import { claimFleetEntry } from "#src/services/fleet/claimFleetEntry";
import { filterFleetEntries } from "#src/services/fleet/filterFleetEntries";
import { readClaimedRefs } from "#src/services/fleet/readClaimedRefs";
import { readFleetEntries } from "#src/services/fleet/readFleetEntries";
import { readMachineLoad } from "#src/services/fleet/readMachineLoad";
import { readRequiredMachineProfile } from "#src/services/fleet/readRequiredMachineProfile";
import { selectTakeableEntries } from "#src/services/fleet/selectTakeableEntries";

// Claims the first entry this machine may take among those `lane` and `kind` filter to, for `worker`, and returns it,
// Or undefined when none is takeable. A queue line with no id is warned about on stderr, so a missing id is never
// Silent
export const claimNextFleetEntry = async (
  lane: string,
  kind: FleetEntryKind | undefined,
  worker: string,
): Promise<FleetEntry | undefined> => {
  const profile = readRequiredMachineProfile();
  // The sample takes a second, and the queue and the claims it is judged against are read while it runs
  const loadSample = readMachineLoad();
  const { entries, skipped } = readFleetEntries();
  if (skipped > 0)
    console.warn(`skipped ${skipped} compute-queue line(s) with no {id}, so they cannot be taken until they have one`);
  const candidates = selectTakeableEntries(
    filterFleetEntries(entries, lane, kind),
    profile,
    readClaimedRefs(),
    Temporal.Now.instant().epochMilliseconds,
  );
  const load = await loadSample;
  for (const entry of candidates)
    if (claimFleetEntry(entry.id, { machine: profile.id, worker }, load).attempt === ClaimAttempt.Won) return entry;
  return undefined;
};
