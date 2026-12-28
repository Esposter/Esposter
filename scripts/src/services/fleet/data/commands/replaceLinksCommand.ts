import type { SubCommandsDef } from "citty";

import { FleetDataVerb } from "#src/models/fleet/data/FleetDataVerb";
import { readStdinLines } from "#src/services/fleet/data/commands/readStdinLines";
import { getParityDirectory } from "#src/services/fleet/data/getParityDirectory";
import { replaceLinkedFolders } from "#src/services/fleet/data/replaceLinkedFolders";
import { defineCommand } from "citty";

// `pnpm ai:fleet:data replace-links` — each linked folder on the way to the directories named on stdin replaced with a
// Copy of its own, as a peer's push asks before it unpacks into them
export const replaceLinksCommand: SubCommandsDef[string] = defineCommand({
  args: { directory: { description: "The parity directory the named directories are under", type: "string" } },
  meta: {
    description: "Replace each linked folder on the way to the directories named on stdin with a copy",
    name: FleetDataVerb.ReplaceLinks,
  },
  run: async ({ args }) => {
    await replaceLinkedFolders(args.directory || getParityDirectory(), await readStdinLines());
  },
});
