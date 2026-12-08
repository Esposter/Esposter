import type { ConvertReport } from "#src/models/imageStudio/ConvertReport";

import { MAX_RELATIVE_DIFFERENCE } from "#src/services/imageStudio/constants";
import { formatConvertBuild } from "#src/services/imageStudio/formatConvertBuild";
import { formatMeasuredBuild } from "#src/services/imageStudio/formatMeasuredBuild";
import { formatPercent } from "#src/services/imageStudio/formatPercent";
import { MEBIBYTE } from "@esposter/shared";

// The report a conversion prints: the licence, the fp32 exports against PyTorch, one line per build with its size and
// Its largest differences, then the build that publishing takes, or the bar no build met
export const formatConversionReport = (report: ConvertReport): string => {
  const lines = [
    `Licence: ${report.licence}`,
    `fp32 exports: ${formatMeasuredBuild(report.exported)}`,
    ...report.builds.map((build) => formatConvertBuild(build)),
  ];
  if (report.selected === undefined)
    lines.push(`No build measures under ${formatPercent(MAX_RELATIVE_DIFFERENCE)} against PyTorch; none is selected`);
  else lines.push(`Selected: int${report.selected.bits} (${(report.selected.bytes / MEBIBYTE).toFixed(0)} MiB)`);
  return lines.join("\n");
};
