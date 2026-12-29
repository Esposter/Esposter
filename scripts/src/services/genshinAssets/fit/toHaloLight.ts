import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Halo, SceneMaterial } from "genshin-engine";
import type { Except } from "type-fest";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { MIDNIGHT_UV, WHITE } from "#src/services/genshinAssets/fit/constants";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { sampleLinearTexture } from "#src/services/genshinAssets/fit/sampleLinearTexture";
import { mapVector } from "#src/services/shared/mapVector";
import { takeOne } from "@esposter/shared";

const COLOR_DECIMALS = 4;
const EDGE_FADE_KEYWORD = "ENABLE_ALPHA_SOFT_EDGE_FADE_ON";
// The light of one halo and how it fades, from the material it is drawn in, which holds what the game sets for
// That disc alone (`applyPlacementValues`). A disc whose colour runs through a ramp by the hour takes the ramp's
// Midnight, since it is lit only while the lamps are
export const toHaloLight = (
  { colors, floats, keywords }: Pick<SceneMaterial, "colors" | "floats" | "keywords">,
  dayRamp?: Texture,
): Except<Halo, "position" | "rotation" | "scale"> => {
  const getFloat = (property: GlowShaderProperty): number => roundFitted(floats[property] ?? 0);
  const [red, green, blue] = colors[GlowShaderProperty.Color] ?? [1, 1, 1, 1];
  const tint = dayRamp ? sampleLinearTexture(dayRamp, MIDNIGHT_UV).colour : WHITE;
  return {
    color: mapVector((channel) =>
      roundFitted(takeOne([red, green, blue], channel) * takeOne(tint, channel), COLOR_DECIMALS),
    ),
    depthFade: getFloat(GlowShaderProperty.DepthFade),
    edgeFade: keywords.includes(EDGE_FADE_KEYWORD) ? getFloat(GlowShaderProperty.EdgeFade) : 0,
    edgePower: getFloat(GlowShaderProperty.EdgePower),
    hazeShare: getFloat(GlowShaderProperty.FogShare),
    nearFade: {
      length: getFloat(GlowShaderProperty.NearFadeLength),
      start: getFloat(GlowShaderProperty.NearFadeStart),
    },
    opacity: roundFitted(floats[GlowShaderProperty.Alpha] ?? 1, COLOR_DECIMALS),
    sizeFade: {
      length: getFloat(GlowShaderProperty.SizeFadeLength),
      start: getFloat(GlowShaderProperty.SizeFadeStart),
    },
  };
};
