import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

import { MAX_RELATIVE_DIFFERENCE } from "#src/services/imageStudio/constants";

// The smallest build every one of whose measured calls stays under the bar, or undefined when no build does
export const selectBuild = (builds: readonly ConvertBuild[]): ConvertBuild | undefined =>
  builds
    .filter(
      (build) =>
        Math.max(build.denoiserMaxRelativeDifference, build.textEncoderMaxRelativeDifference) < MAX_RELATIVE_DIFFERENCE,
    )
    .toSorted((first, second) => first.bytes - second.bytes)[0];
