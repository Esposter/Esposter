import type { LeafPalette } from "#src/models/genshinAssets/fit/LeafPalette";
import type { LeafTextures } from "#src/models/genshinAssets/fit/LeafTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { LeafShaderProperty } from "#src/models/genshinAssets/fit/LeafShaderProperty";
import { NONE } from "#src/services/genshinAssets/fit/constants";
import { readLeafPalette } from "#src/services/genshinAssets/fit/readLeafPalette";
import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";
import { toLinear } from "#src/services/shared/toLinear";
import { MathUtils } from "three";

// What a leaf shader's material draws at a point of a card, as the program the game compiles for it computes it. The
// Leaf lies between its palette's dark and light, or is the twig, under the crown's top colour where its mask holds
// Snow, and is shaded in the crown's hollows, which the vertices' alpha holds. It is brighter the more it looks up, and
// Snow lies over that. The side turned from the light, which the shader darkens itself, is left to the world's own
// Shading, and the snow's glitter is not read
export const createLeafPaintReader = (
  { colors, floats }: SceneMaterial,
  { diffuse, masks, palettes }: LeafTextures,
): ((point: SurfacePoint) => SurfacePaint) => {
  const getFloat = (property: LeafShaderProperty): number => floats[property] ?? 0;
  const getColour = (property: LeafShaderProperty): Vector => {
    const [red, green, blue] = colors[property] ?? NONE;
    return [red, green, blue];
  };
  // A material with no table of palettes is drawn in its own colours
  const { dark, hollow, light, top, topOffset, topScale }: LeafPalette = palettes
    ? readLeafPalette(palettes, getFloat(LeafShaderProperty.PaletteIndex))
    : {
        dark: getColour(LeafShaderProperty.DarkColor),
        hollow: getColour(LeafShaderProperty.HollowColor),
        light: getColour(LeafShaderProperty.LightColor),
        top: getColour(LeafShaderProperty.TopColor),
        topOffset: getFloat(LeafShaderProperty.TopOffset),
        topScale: getFloat(LeafShaderProperty.TopScale),
      };
  const twig = getColour(LeafShaderProperty.BranchColor);
  const snow = getColour(LeafShaderProperty.SnowColor);
  const isHollowed = hollow.some((channel) => channel > 0);
  const isDiffuse = Boolean(getFloat(LeafShaderProperty.IsDiffuse));
  return ({ up, uv, vertexColour }) => {
    const openness = vertexColour[3] ?? 1;
    const { colour, coverage: leafShare } = masks
      ? sampleSurfaceTexture(masks, uv)
      : { colour: mapVector(() => BYTE), coverage: 1 };
    const [lightness, snowiness, cover] = mapVector((channel) => colour[channel] / BYTE);
    const laid = isDiffuse && diffuse ? sampleSurfaceTexture(diffuse, uv).colour : mapVector(() => BYTE);
    const bare = mixVectors(twig, mixVectors(dark, light, lightness), leafShare);
    const leaf = mapVector((channel) => bare[channel] * toLinear(laid[channel] / BYTE));
    const topShare = MathUtils.clamp(up * topScale + topOffset, 0, 1) * leafShare * snowiness;
    const topped = mixVectors(
      leaf,
      mapVector((channel) => top[channel] * leafShare),
      topShare,
    );
    const shaded = isHollowed ? mixVectors(hollow, topped, openness) : topped;
    const lit = mixVectors(
      mapVector((channel) => shaded[channel] * (1 + up)),
      leaf,
      (1 - leafShare) * getFloat(LeafShaderProperty.BranchOpenness),
    );
    const snowShare =
      MathUtils.clamp(
        MathUtils.smoothstep(
          up + snowiness + getFloat(LeafShaderProperty.SnowOffset),
          0,
          getFloat(LeafShaderProperty.SnowSoftness),
        ) * getFloat(LeafShaderProperty.SnowIntensity),
        0,
        1,
      ) *
      MathUtils.clamp(
        openness * getFloat(LeafShaderProperty.SnowHollowScale) + getFloat(LeafShaderProperty.SnowHollowOffset),
        0,
        1,
      );
    return {
      colour: mixVectors(lit, snow, snowShare),
      glow: NONE,
      ...(cover < getFloat(LeafShaderProperty.CutOff) && { isCutOut: true }),
    };
  };
};
