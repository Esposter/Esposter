import type { HeightBlendOptions } from "#src/models/genshinAssets/fit/HeightBlendOptions";

import { MathUtils } from "three";

// The shader's own numbers: a material's spread is taken from this one, a share counts twice, and a contrast steepens
// The edge by this much a unit
const MAX_SPREAD = 10.1;
const SHARE_GAIN = 2;
const CONTRAST_GAIN = 10;
// The share of a point a layer covers, as the game's height blend turns the share it is painted for into an edge along
// The two layers' heights, each from 0 to 1 and 0 where a material has no height
export const createHeightBlend = ({
  contrast,
  inversion,
  offset,
  spread,
}: HeightBlendOptions): ((share: number, baseHeight?: number, coverHeight?: number) => number) => {
  const steepness = Math.abs(contrast) * CONTRAST_GAIN;
  return (share, baseHeight = 0, coverHeight = 0) => {
    const height = contrast < 0 ? 1 - coverHeight : coverHeight;
    const high = MathUtils.clamp(Math.max(baseHeight, height) + 1 - offset, 0, 1);
    const low = MathUtils.clamp(Math.min(baseHeight, height) - 1 + offset, 0, 1);
    const edge = MathUtils.lerp((low + high) / 2, high, Math.abs(contrast));
    const bias = MathUtils.lerp(1 - edge, edge, MathUtils.clamp(inversion, 0, 1));
    const spreadShare = MathUtils.clamp(share, 0, 1) ** (MAX_SPREAD - spread);
    const blended = MathUtils.clamp(spreadShare * SHARE_GAIN + bias - 1, 0, 1);
    return MathUtils.clamp(blended * (1 + 2 * steepness) - steepness, 0, 1);
  };
};
