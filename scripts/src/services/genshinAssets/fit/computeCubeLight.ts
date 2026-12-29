import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { BYTE } from "#src/services/shared/constants";
import { takeOne } from "@esposter/shared";

// What the game's programs weigh a linear colour's channels by for its light, which come to about half
const LIGHT_WEIGHTS = [0.0396819152, 0.45802179, 0.00609653955];
// How much of its paint ice shows through the cube map behind it: the light of the cube, each channel held under the
// Most the ice passes, over every way it can be looked through, each texel by how much of the sky it covers. The game
// Reads it along the eye's own ray bent through the surface. Its ice is so near clear, or passes so little, that every
// Way reads nearly the same, so one share stands for them all
export const computeCubeLight = ({ data, info: { channels, height, width } }: Texture, maxLight: number): number => {
  let light = 0;
  let cover = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const across = ((2 * ((x % height) + 0.5)) / height - 1) ** 2;
      const down = ((2 * (y + 0.5)) / height - 1) ** 2;
      const texelCover = (1 + across + down) ** -1.5;
      cover += texelCover;
      for (const [channel, weight] of LIGHT_WEIGHTS.entries())
        light += texelCover * weight * Math.min(takeOne(data, (y * width + x) * channels + channel) / BYTE, maxLight);
    }
  return light / cover;
};
