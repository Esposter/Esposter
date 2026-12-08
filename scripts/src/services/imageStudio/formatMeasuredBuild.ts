import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

import { formatPercent } from "#src/services/imageStudio/formatPercent";

// The three graphs' largest differences against PyTorch, as the report names them
export const formatMeasuredBuild = (measured: MeasuredBuild): string =>
  `decoder ${formatPercent(measured.decoderMaxRelativeDifference)}, denoiser ${formatPercent(measured.denoiserMaxRelativeDifference)}, text encoder ${formatPercent(measured.textEncoderMaxRelativeDifference)}`;
