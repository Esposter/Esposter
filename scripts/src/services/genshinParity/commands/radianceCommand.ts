import type { RadianceRow } from "#src/models/genshinParity/radiance/RadianceRow";
import type { SubCommandsDef } from "citty";

import { readRadianceTables } from "#src/services/genshinParity/radiance/readRadianceTables";
import { defineCommand } from "citty";

// Formats a ratio or a radiance to three decimals
const formatValue = (value: number): string => value.toFixed(3);

// The table's rows as Markdown, one family's light a line
const printRows = (rows: readonly RadianceRow[]): void => {
  console.log("| Family | Light | Pixels | Clipped | Ours mean | Reference mean | Ratio | R | G | B |");
  console.log("| :----- | :---- | -----: | ------: | --------: | -------------: | ----: | -: | -: | -: |");
  for (const { channelRatios, clipped, family, light, oursMean, pixels, ratio, referenceMean } of rows)
    console.log(
      `| ${family} | ${light} | ${pixels} | ${clipped} | ${formatValue(oursMean)} | ${formatValue(referenceMean)} | ${formatValue(ratio)} | ${formatValue(channelRatios[0])} | ${formatValue(channelRatios[1])} | ${formatValue(channelRatios[2])} |`,
    );
};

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
