import type { SheetTextures } from "#src/models/genshinAssets/fit/SheetTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { SceneMaterial } from "genshin-engine";

import { computeIceTopColour } from "#src/services/genshinAssets/fit/computeIceTopColour";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { NONE } from "#src/services/genshinAssets/fit/constants";
import { createSnowHeightBlend } from "#src/services/genshinAssets/fit/createSnowHeightBlend";
import { sampleLinearTexture } from "#src/services/genshinAssets/fit/sampleLinearTexture";
import { mapVector } from "#src/services/shared/mapVector";
import { MathUtils } from "three";

// How the shader scales a sheet's own map where it tints the ice, and where it colours the snow
const ICE_TINT_SCALE = 17 / 6;
const SNOW_TINT_SCALE = 0.9884;
// What a sheet of sea ice draws at a point of it, as the program the game compiles for a cracked ice with no sides
// Computes it, seen from past the distance its cracks fade over: the ice's top tinted by the sheet's own map, under
// Snow in the same map's colour as far as its alpha says
export const createSheetPaintReader = (
  material: Pick<SceneMaterial, "colors" | "floats">,
  { near, sheet, top, underlayer }: SheetTextures,
): ((point: Pick<SurfacePoint, "uv">) => SurfacePaint) => {
  const topColour = computeIceTopColour(material, { top, underlayer });
  const topHeight = near ? computeMeanTexel(near).coverage : 0;
  const blendHeights = createSnowHeightBlend(material);
  return ({ uv }) => {
    const { colour: tint, coverage } = sampleLinearTexture(sheet, uv);
    const snowShare = blendHeights(coverage, topHeight);
    return {
      colour: mapVector((channel) =>
        MathUtils.lerp(topColour[channel] * tint[channel] * ICE_TINT_SCALE, tint[channel] * SNOW_TINT_SCALE, snowShare),
      ),
      glow: NONE,
    };
  };
};
