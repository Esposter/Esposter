import type { Peer } from "#src/models/fleet/data/Peer";
import type { StampEntry } from "#src/models/fleet/data/StampEntry";

import { FleetDataVerb } from "#src/models/fleet/data/FleetDataVerb";
import { getFleetCommand } from "#src/services/fleet/data/getFleetCommand";
import { parseStampEntry } from "#src/services/fleet/data/parseStampEntry";
import { readRemoteLines } from "#src/services/fleet/data/readRemoteLines";

// The stamps among the paths a peer holds, printed by its own `ai:fleet:data stamps`. The paths go over stdin, as the
// Listings do, and a path the peer holds no stamp at prints nothing
export const readRemoteStamps = async (peer: Peer, remoteDirectory: string, paths: string[]): Promise<StampEntry[]> => {
  if (paths.length === 0) return [];
  const stamps: StampEntry[] = [];
  for await (const line of readRemoteLines(
    peer,
    getFleetCommand(peer, FleetDataVerb.Stamps, remoteDirectory, ""),
    "its provenance stamps could not be read over ssh",
    paths.join("\n"),
  ))
    stamps.push(parseStampEntry(line));
  return stamps;
};
