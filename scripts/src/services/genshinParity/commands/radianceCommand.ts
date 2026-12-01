import type { SubCommandsDef } from "citty";

import { printRows } from "#src/services/genshinParity/commands/printRows";
import { readRadianceTables } from "#src/services/genshinParity/radiance/readRadianceTables";
import { defineCommand } from "citty";

// The radiance table of every login reference whose screen draws the scene, per reference and pooled over all of them.
// Each family is read lit, shaded and whole. Its last line is the rows as JSON
export const radianceCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description:
      "Recover each login reference's scene radiance from its display colour by the tone curve's inverse, and tabulate ours over it per family and light, as a ratio, with the bloom drawn off",
    name: "radiance",
  },
  run: async () => {
    const { perReference, pooled, skipped } = await readRadianceTables();
    for (const { reason, referenceId } of skipped) console.log(`${referenceId}: not read, ${reason}`);
    for (const { referenceId, rows } of perReference) {
      console.log(referenceId);
      printRows(rows);
    }
    console.log("pooled over the login references");
    printRows(pooled);
    console.log(JSON.stringify({ perReference, pooled }));
  },
});
