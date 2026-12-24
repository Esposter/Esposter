import type { ScenePlane } from "#src/models/genshinParity/display/ScenePlane";

import { takeOne } from "@esposter/shared";
import { BLOOM_BLUR_TEXELS } from "genshin-engine";

// The blur's four taps a pass, two a side, read through the bilinear filter: each tap lands between its pixel and the
// Next, so a pass weighs a pixel by what the taps leave on it and each neighbour by half the rest
const NEIGHBOUR_WEIGHT = BLOOM_BLUR_TEXELS.reduce((sum, distance) => sum + distance, 0) / BLOOM_BLUR_TEXELS.length / 2;
const CENTRE_WEIGHT = 1 - NEIGHBOUR_WEIGHT * 2;
// A bloom level blurred as `GameBloomNode` blurs it, a row pass and then a column pass, the frame's edge held past it
export const blurBloomLevel = ({ data, height, width }: ScenePlane): ScenePlane => {
  const blur = (source: Float32Array, columnStep: number, rowStep: number): Float32Array =>
    source.map((value, index) => {
      const column = index % width;
      const row = Math.floor(index / width);
      const [before, after] = [-1, 1].map((side) => {
        const nearColumn = Math.min(Math.max(column + side * columnStep, 0), width - 1);
        const nearRow = Math.min(Math.max(row + side * rowStep, 0), height - 1);
        return takeOne(source, nearRow * width + nearColumn);
      });
      return CENTRE_WEIGHT * value + NEIGHBOUR_WEIGHT * ((before ?? 0) + (after ?? 0));
    });
  return { data: blur(blur(data, 1, 0), 0, 1), height, width };
};
