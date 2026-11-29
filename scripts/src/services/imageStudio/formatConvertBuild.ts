import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

import { formatPercent } from "#src/services/imageStudio/formatPercent";
import { MEBIBYTE } from "#src/services/shared/constants";

// One build's line in the conversion report: its weight width, its size and its largest differences against PyTorch
export const formatConvertBuild = (build: ConvertBuild): string =>
  `int${build.bits}: ${(build.bytes / MEBIBYTE).toFixed(0)} MiB, denoiser ${formatPercent(build.denoiserMaxRelativeDifference)}, text encoder ${formatPercent(build.textEncoderMaxRelativeDifference)}`;
