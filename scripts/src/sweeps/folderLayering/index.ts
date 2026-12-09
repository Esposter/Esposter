import { formatFolderLayeringFinding } from "#src/services/sweeps/folderLayering/formatFolderLayeringFinding";
import { readFolderLayeringFindings } from "#src/services/sweeps/folderLayering/readFolderLayeringFindings";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

// Prints each folder that breaks the layer-placement rule, as the list the folder-layering ledger's pass reads.
// The workspace suite `folderLayering.test.ts` fails on the mixed and misfiled folders in it.
// The flat ones are candidates, which the pass judges.
await runCommand(
  defineCommand({
    meta: {
      description:
        "Print each folder that mixes layers, holds a file its layer folder does not allow, or holds too many layered files",
      name: "ai:sweep:folder-layering",
    },
    run: () => {
      for (const finding of readFolderLayeringFindings()) console.info(formatFolderLayeringFinding(finding));
    },
  }),
);
