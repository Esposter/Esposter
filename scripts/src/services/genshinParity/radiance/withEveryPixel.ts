import type { RadianceTally } from "#src/models/genshinParity/radiance/RadianceTally";

import { mergeRadianceTallies } from "#src/services/genshinParity/radiance/mergeRadianceTallies";

// The family a frame's every scored pixel is tallied under as well, so one row reads the whole frame's ratio. A uniform
// Exposure error shows in that row and in no single family
const EVERY_PIXEL = "every pixel";
// The tallies of a frame with every family also summed under the whole frame's name
export const withEveryPixel = (tallies: readonly RadianceTally[]): RadianceTally[] => [
  ...tallies,
  ...mergeRadianceTallies([tallies.map((tally) => ({ ...tally, family: EVERY_PIXEL }))]),
];
