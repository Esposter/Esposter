import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { computeMean } from "#src/services/recreation/statistics/computeMean";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";

// Points a texture's mean is read at across it, each way
const SAMPLE_COUNT = 32;
// What a texture tiled too finely for a surface to show comes to: its mean colour in linear light, and its mean alpha
export const computeMeanTexel = (texture: Texture): { colour: Vector; coverage: number } => {
  const texels = Array.from({ length: SAMPLE_COUNT ** 2 }, (_texel, index) =>
    sampleSurfaceTexture(texture, [
      ((index % SAMPLE_COUNT) + 1 / 2) / SAMPLE_COUNT,
      (Math.floor(index / SAMPLE_COUNT) + 1 / 2) / SAMPLE_COUNT,
    ]),
  );
  return {
    colour: computeMeanVector(texels.map(({ colour }) => mapVector((channel) => toLinear(colour[channel] / BYTE)))),
    coverage: computeMean(texels.map(({ coverage }) => coverage)),
  };
};
