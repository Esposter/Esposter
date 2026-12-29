import type { Vector } from "#src/models/shared/Vector";

import { CUBE_PIXEL_BYTES } from "#src/services/genshinAssets/cubeMaps/constants";
import { COOKIE_ALPHA_CHANNEL } from "#src/services/genshinAssets/lamps/constants";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";
import { takeOne } from "@esposter/shared";

// The light a cube cookie lets through over all its faces, from their pixels blue first: a colour by its alpha, in
// Linear light. A lamp of ours holds no picture, so it throws this every way
export const computeCubeCookieTint = (pixels: Buffer): Vector => {
  const sum: Vector = [0, 0, 0];
  for (let pixel = 0; pixel < pixels.length; pixel += CUBE_PIXEL_BYTES) {
    const alpha = takeOne(pixels, pixel + COOKIE_ALPHA_CHANNEL) / BYTE;
    for (const channel of [0, 1, 2] as const)
      sum[channel] += toLinear(takeOne(pixels, pixel + 2 - channel) / BYTE) * alpha;
  }
  return mapVector((channel) => sum[channel] / (pixels.length / CUBE_PIXEL_BYTES));
};
