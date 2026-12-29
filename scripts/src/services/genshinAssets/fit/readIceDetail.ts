import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";

// How light a detail map is at a point, and its alpha: neither is a colour, so neither is decoded. None is dark and
// Flat
export const readIceDetail = (
  texture: Texture | undefined,
  uv: readonly [number, number],
): { height: number; light: number } => {
  if (!texture) return { height: 0, light: 0 };
  const { colour, coverage } = sampleSurfaceTexture(texture, uv);
  return { height: coverage, light: colour[2] / BYTE };
};
