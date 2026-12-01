import type { DirectoryListing } from "#src/models/fleet/data/DirectoryListing";
import type { Peer } from "#src/models/fleet/data/Peer";

import { FleetDataVerb } from "#src/models/fleet/data/FleetDataVerb";
import { getFleetCommand } from "#src/services/fleet/data/getFleetCommand";
import { parseDirectoryListing } from "#src/services/fleet/data/parseDirectoryListing";
import { readRemoteLines } from "#src/services/fleet/data/readRemoteLines";

// The peer's files in each of the directories, one line per directory and streamed, so the peer's listing never
// Waits on a whole copy in memory. The directories go over stdin, so a long list never meets an argument limit
export const readRemoteListings = async function* (
  peer: Peer,
  remoteDirectory: string,
  directories: string[],
): AsyncGenerator<DirectoryListing> {
  for await (const line of readRemoteLines(
    peer,
    getFleetCommand(peer, FleetDataVerb.Files, remoteDirectory, " --stdin"),
    "its file listing could not be read over ssh",
    directories.join("\n"),
  ))
    yield parseDirectoryListing(line);
};
