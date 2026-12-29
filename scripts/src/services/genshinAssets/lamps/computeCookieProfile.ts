import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";

import { COOKIE_ALPHA_CHANNEL, COOKIE_STEPS } from "#src/services/genshinAssets/lamps/constants";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";
import { takeOne } from "@esposter/shared";

// The light a cookie lets through at each step from its middle to its rim, in linear light and all the way round it:
// Its colour by its alpha, which the game fades its edges in
export const computeCookieProfile = ({ data, info: { channels, height, width } }: Texture): Vector[] => {
  const sums = Array.from({ length: COOKIE_STEPS }, () => ({ color: [0, 0, 0] satisfies Vector, count: 0 }));
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot((x + 0.5) / width - 0.5, (y + 0.5) / height - 0.5) * 2;
      if (distance >= 1) continue;
      const sum = takeOne(sums, Math.floor(distance * COOKIE_STEPS));
      const texel = (y * width + x) * channels;
      const alpha = channels > COOKIE_ALPHA_CHANNEL ? takeOne(data, texel + COOKIE_ALPHA_CHANNEL) / BYTE : 1;
      for (const channel of [0, 1, 2] as const)
        sum.color[channel] += toLinear(takeOne(data, texel + channel) / BYTE) * alpha;
      sum.count++;
    }
  return sums.map(({ color, count }) => mapVector((channel) => color[channel] / Math.max(count, 1)));
};
