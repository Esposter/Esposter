import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";

// How high a layer stands at a point, by its mask's blue, and 0 where it has none, since the game's shaders draw a mask
// No material names black
export const getSurfaceHeight = (mask: Texture | undefined, uv: readonly [number, number]): number =>
  mask ? sampleSurfaceTexture(mask, uv).colour[2] / BYTE : 0;
