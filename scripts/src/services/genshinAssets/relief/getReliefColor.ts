import type { ReliefRamp } from "#src/models/genshinAssets/relief/ReliefRamp";
import type { RgbColor } from "#src/models/genshinAssets/relief/RgbColor";

import { CLIFF_SLOPE_END, CLIFF_SLOPE_START } from "#src/services/genshinAssets/relief/constants";
import { takeOne } from "@esposter/shared";
import { MathUtils } from "three";

const mix = (first: RgbColor, second: RgbColor, share: number): RgbColor => [
  MathUtils.lerp(first[0], second[0], share),
  MathUtils.lerp(first[1], second[1], share),
  MathUtils.lerp(first[2], second[2], share),
];
// The colour the ramp gives a place: between the two stops its height falls between, and toward the cliffs' as its
// Slope steepens, though never under the water
export const getReliefColor = ({ cliffColor, stops }: ReliefRamp, height: number, slope: number): RgbColor => {
  const upperIndex = stops.findIndex((stop) => stop.height >= height);
  const upper = upperIndex === -1 ? takeOne(stops, stops.length - 1) : takeOne(stops, upperIndex);
  const lower = upperIndex > 0 ? takeOne(stops, upperIndex - 1) : upper;
  const share = upper.height === lower.height ? 0 : (height - lower.height) / (upper.height - lower.height);
  const color = mix(lower.color, upper.color, MathUtils.clamp(share, 0, 1));
  return height <= 0 ? color : mix(color, cliffColor, MathUtils.smoothstep(slope, CLIFF_SLOPE_START, CLIFF_SLOPE_END));
};
