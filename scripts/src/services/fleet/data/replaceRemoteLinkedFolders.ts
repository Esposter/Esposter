import type { Peer } from "#src/models/fleet/data/Peer";

import { FleetDataVerb } from "#src/models/fleet/data/FleetDataVerb";
import { getFleetCommand } from "#src/services/fleet/data/getFleetCommand";
import { readRemoteLines } from "#src/services/fleet/data/readRemoteLines";

// Replaces the linked folders on the way to the directories on the peer, by its own `ai:fleet:data replace-links`. The
// Directories go over stdin, as the listings do
export const replaceRemoteLinkedFolders = async (
  peer: Peer,
  remoteDirectory: string,
  directories: Iterable<string>,
): Promise<void> => {
  for await (const line of readRemoteLines(
    peer,
    getFleetCommand(peer, FleetDataVerb.ReplaceLinks, remoteDirectory, ""),
    "its linked folders could not be replaced over ssh",
    [...directories].join("\n"),
  ))
    console.info(line);
};
