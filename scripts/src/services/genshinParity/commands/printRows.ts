import type { RadianceRow } from "#src/models/genshinParity/radiance/RadianceRow";

import { formatValue } from "#src/services/genshinParity/commands/formatValue";

// The table's rows as Markdown, one family's light a line
export const printRows = (rows: readonly RadianceRow[]): void => {
  console.log("| Family | Light | Pixels | Clipped | Ours mean | Reference mean | Ratio | R | G | B |");
  console.log("| :----- | :---- | -----: | ------: | --------: | -------------: | ----: | -: | -: | -: |");
  for (const { channelRatios, clipped, family, light, oursMean, pixels, ratio, referenceMean } of rows)
    console.log(
      `| ${family} | ${light} | ${pixels} | ${clipped} | ${formatValue(oursMean)} | ${formatValue(referenceMean)} | ${formatValue(ratio)} | ${formatValue(channelRatios[0])} | ${formatValue(channelRatios[1])} | ${formatValue(channelRatios[2])} |`,
    );
};
