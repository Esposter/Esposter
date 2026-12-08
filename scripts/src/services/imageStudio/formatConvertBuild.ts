import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

import { formatMeasuredBuild } from "#src/services/imageStudio/formatMeasuredBuild";
import { MEBIBYTE } from "@esposter/shared";

// One build's line in the conversion report: its weight width, its size and its largest differences against PyTorch
export const formatConvertBuild = (build: ConvertBuild): string =>
  `int${build.bits}: ${(build.bytes / MEBIBYTE).toFixed(0)} MiB, ${formatMeasuredBuild(build)}`;
