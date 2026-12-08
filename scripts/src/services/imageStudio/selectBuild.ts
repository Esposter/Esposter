import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

import { MAX_RELATIVE_DIFFERENCE } from "#src/services/imageStudio/constants";

// The smallest build every one of whose measured calls stays under the bar, or undefined when no build does
export const selectBuild = (builds: readonly ConvertBuild[]): ConvertBuild | undefined =>
  builds
    .filter(
      (build) =>
        Math.max(
          build.decoderMaxRelativeDifference,
          build.denoiserMaxRelativeDifference,
          build.textEncoderMaxRelativeDifference,
        ) < MAX_RELATIVE_DIFFERENCE,
    )
    .toSorted((firstBuild, secondBuild) => firstBuild.bytes - secondBuild.bytes)[0];
