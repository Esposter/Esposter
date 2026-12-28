import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";

// A mask's four channels at a point, each from 0 to 1, and undefined for one its material does not name
export const sampleChannels = (
  mask: Texture | undefined,
  uv: readonly [number, number],
): [red: number, green: number, blue: number, alpha: number] | undefined => {
  if (!mask) return undefined;
  const { colour, coverage } = sampleSurfaceTexture(mask, uv);
  return [colour[0] / BYTE, colour[1] / BYTE, colour[2] / BYTE, coverage];
};
