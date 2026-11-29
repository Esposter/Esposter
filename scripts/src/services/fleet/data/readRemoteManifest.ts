import type { Manifest } from "#src/models/fleet/data/Manifest";
import type { Peer } from "#src/models/fleet/data/Peer";

import { getFleetCommand } from "#src/services/fleet/data/getFleetCommand";
import { parseManifest } from "#src/services/fleet/data/parseManifest";
import { readRemoteLines } from "#src/services/fleet/data/readRemoteLines";

// The peer's manifest for the folders, printed by its own `ai:fleet:data manifest`
export const readRemoteManifest = async (peer: Peer, remoteDirectory: string, folders: string[]): Promise<Manifest> => {
  const lines: string[] = [];
  for await (const line of readRemoteLines(
    peer,
    getFleetCommand(peer, "manifest", remoteDirectory, ` --folders ${folders.join(",")}`),
    "its manifest could not be read over ssh",
  ))
    lines.push(line);
  return parseManifest(lines.join("\n"));
};
