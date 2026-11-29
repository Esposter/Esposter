import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";
import type { ConvertReport } from "#src/models/imageStudio/ConvertReport";

import { MAX_RELATIVE_DIFFERENCE } from "#src/services/imageStudio/constants";
import { formatConvertBuild } from "#src/services/imageStudio/formatConvertBuild";
import { formatPercent } from "#src/services/imageStudio/formatPercent";
import { MEBIBYTE } from "#src/services/shared/constants";

// The report a conversion prints: the licence, one line per build with its size and its largest differences, then the
// build that publishing takes, or the bar no build met
export const formatConversionReport = (report: ConvertReport): string => {
  const lines = [`Licence: ${report.licence}`, ...report.builds.map(formatConvertBuild)];
  if (report.selected === undefined)
    lines.push(`No build measures under ${formatPercent(MAX_RELATIVE_DIFFERENCE)} against PyTorch; none is selected`);
  else lines.push(`Selected: int${report.selected.bits} (${(report.selected.bytes / MEBIBYTE).toFixed(0)} MiB)`);
  return lines.join("\n");
};
