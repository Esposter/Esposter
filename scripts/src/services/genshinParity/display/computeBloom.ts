import type { ScenePlane } from "#src/models/genshinParity/display/ScenePlane";

import { blurBloomLevel } from "#src/services/genshinParity/display/blurBloomLevel";
import { sampleScenePlane } from "#src/services/genshinParity/display/sampleScenePlane";
import { shrinkScenePlane } from "#src/services/genshinParity/display/shrinkScenePlane";
import { takeOne } from "@esposter/shared";
import {
  GENSHIN_BLOOM_INTENSITY,
  GENSHIN_BLOOM_LEVELS,
  GENSHIN_BLOOM_SCALER,
  GENSHIN_BLOOM_THRESHOLD,
} from "genshin-engine";

// Calls back with each pixel of a plane that size and where its centre lies, as shares of the plane's width and height
const forEachPixelShare = (
  { height, width }: Pick<ScenePlane, "height" | "width">,
  callback: (pixel: number, horizontalShare: number, verticalShare: number) => void,
): void => {
  for (let row = 0; row < height; row++)
    for (let column = 0; column < width; column++)
      callback(row * width + column, (column + 0.5) / width, (row + 0.5) / height);
};
// The bloom of a frame's channel in scene colour as `GameBloomNode` draws it: what stands over the threshold, shrunk
// To each level's height in turn and blurred there, the levels summed by their weights. They are summed at the first
// Level's size, the finest detail the bloom holds, and that sum is sampled once a pixel. The lights are read where the
// Frame is scored alone, and the pixels it leaves out (an interface's buttons, a recording's black rows) take the mean
// Of the lights around them, by the same chain drawn over the scored pixels
export const computeBloom = ({ data, height, width }: ScenePlane, scored: Uint8Array): Float32Array => {
  let lights: ScenePlane = {
    data: data.map((value, pixel) => Math.max(value - GENSHIN_BLOOM_THRESHOLD, 0) * takeOne(scored, pixel)),
    height,
    width,
  };
  let shares: ScenePlane = { data: Float32Array.from(scored), height, width };
  let glow: ScenePlane | undefined;
  for (const { height: levelHeight, weight } of GENSHIN_BLOOM_LEVELS) {
    const drawnHeight = Math.min(levelHeight, height);
    const drawnWidth = Math.max(1, Math.round((width * drawnHeight) / height));
    const levelLights = blurBloomLevel(shrinkScenePlane(lights, drawnWidth, drawnHeight));
    const levelShares = blurBloomLevel(shrinkScenePlane(shares, drawnWidth, drawnHeight));
    glow ??= { data: new Float32Array(drawnWidth * drawnHeight), height: drawnHeight, width: drawnWidth };
    const { data: glowData } = glow;
    const strength = weight * GENSHIN_BLOOM_SCALER * GENSHIN_BLOOM_INTENSITY;
    forEachPixelShare(glow, (pixel, horizontalShare, verticalShare) => {
      const share = sampleScenePlane(levelShares, horizontalShare, verticalShare);
      if (share > 0)
        glowData[pixel] =
          takeOne(glowData, pixel) + (strength * sampleScenePlane(levelLights, horizontalShare, verticalShare)) / share;
    });
    lights = levelLights;
    shares = levelShares;
  }
  const bloom = new Float32Array(data.length);
  const summedGlow = glow;
  if (summedGlow)
    forEachPixelShare({ height, width }, (pixel, horizontalShare, verticalShare) => {
      bloom[pixel] = sampleScenePlane(summedGlow, horizontalShare, verticalShare);
    });
  return bloom;
};
