import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

import { MAX_RELATIVE_DIFFERENCE } from "#src/services/imageStudio/constants";
import { getWorstRelativeDifference } from "#src/services/imageStudio/getWorstRelativeDifference";

// The smallest build every one of whose measured calls stays under the bar, or undefined when no build does
export const selectBuild = (builds: readonly ConvertBuild[]): ConvertBuild | undefined =>
  builds
    .filter((build) => getWorstRelativeDifference(build) < MAX_RELATIVE_DIFFERENCE)
    .toSorted((firstBuild, secondBuild) => firstBuild.bytes - secondBuild.bytes)[0];
