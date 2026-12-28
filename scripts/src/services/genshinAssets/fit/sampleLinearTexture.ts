import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { toLinear } from "#src/services/shared/toLinear";
import { takeOne } from "@esposter/shared";

// A texture's colour at a point, in linear light, with its alpha there
export const sampleLinearTexture = (
  texture: Texture,
  uv: readonly [number, number],
): { colour: Vector; coverage: number } => {
  const { colour, coverage } = sampleSurfaceTexture(texture, uv);
  return { colour: mapVector((channel) => toLinear(takeOne(colour, channel) / BYTE)), coverage };
};
