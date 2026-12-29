import type { IceTextures } from "#src/models/genshinAssets/fit/IceTextures";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { IceShaderProperty } from "#src/models/genshinAssets/fit/IceShaderProperty";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { NONE } from "#src/services/genshinAssets/fit/constants";
import { mapTextureGrid } from "#src/services/genshinAssets/fit/mapTextureGrid";
import { readIceDetail } from "#src/services/genshinAssets/fit/readIceDetail";
import { computeMeanVector } from "#src/services/shared/computeMeanVector";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";

// The colour the cracked ice shader draws a flat top in, seen from past the distance its cracks fade over: a tint
// Between a dark and a light one, as light as its detail map, over the layer under it. Its texture is laid by the place
// In the world, one tile over some hundred metres, so a part takes its mean
export const computeIceTopColour = (
  { colors }: Pick<SceneMaterial, "colors">,
  { top, underlayer }: Pick<IceTextures, "top" | "underlayer">,
): Vector => {
  const [dark, light, underlayerTint] = [
    IceShaderProperty.Dark,
    IceShaderProperty.Light,
    IceShaderProperty.UnderlayerTint,
  ].map((property): Vector => {
    const [red, green, blue] = colors[property] ?? NONE;
    return [red, green, blue];
  });
  const surface = computeMeanVector(
    mapTextureGrid((uv): Vector => {
      const { light: share } = readIceDetail(top, uv);
      const lit = mixVectors(dark ?? NONE, light ?? NONE, share);
      return mapVector((channel) => lit[channel] * share);
    }),
  );
  const under = underlayer ? computeMeanTexel(underlayer).colour : NONE;
  return mapVector((channel) => surface[channel] + under[channel] * (underlayerTint ?? NONE)[channel]);
};
