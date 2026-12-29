import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";

import { mapTextureGrid } from "#src/services/genshinAssets/fit/mapTextureGrid";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { computeMean } from "#src/services/recreation/statistics/computeMean";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";

// What a texture tiled too finely for a surface to show comes to: its mean colour in linear light, and its mean alpha
export const computeMeanTexel = (texture: Texture): { colour: Vector; coverage: number } => {
  const texels = mapTextureGrid((uv) => sampleSurfaceTexture(texture, uv));
  return {
    colour: computeMeanVector(texels.map(({ colour }) => mapVector((channel) => toLinear(colour[channel] / BYTE)))),
    coverage: computeMean(texels.map(({ coverage }) => coverage)),
  };
};
