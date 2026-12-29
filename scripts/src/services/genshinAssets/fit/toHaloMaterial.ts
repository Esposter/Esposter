import type { HaloBeam, HaloMaterial, SceneMaterial } from "genshin-engine";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";
import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";

// The ray's ramp, the second mask its material reads, which no disc's names
const BEAM_KEYWORD = "ENABLE_MASK_TEX_ON_COPYID_1";
const COVERING_DESTINATION_BLEND = 10;
const FACING_KEYWORD = "ENABLE_FACE_CAMERA_ON";
// A ray's own light, each measure as its material states it. A tiling holds how often its texture repeats across and
// Along the ray, then where it starts across and along
const toBeam = ({ colors, floats }: Pick<SceneMaterial, "colors" | "floats">): HaloBeam => {
  const [, rampScale = 1, , rampOffset = 0] = colors[GlowShaderProperty.BeamRampTiling] ?? [];
  const [streakScale = 1] = colors[GlowShaderProperty.BeamStreakTiling] ?? [];
  return {
    baseLight: roundFitted(floats[GlowShaderProperty.BeamLight] ?? 1),
    rampOffset: roundFitted(rampOffset),
    rampScale: roundFitted(rampScale),
    streakLight: roundFitted(floats[GlowShaderProperty.BeamStreakLight] ?? 1),
    streakScale: roundFitted(streakScale),
  };
};
// How a glow material draws its halos, from what it states of them all: whether they are rays, whether they turn to the
// Camera, whether they fade out past a distance, and whether they are blended over what is behind them, by Unity's one
// Less the source's alpha. What each halo sets for itself is `toHaloLight`'s
export const toHaloMaterial = ({
  colors,
  floats,
  keywords,
}: Pick<SceneMaterial, "colors" | "floats" | "keywords">): HaloMaterial => ({
  ...(keywords.includes(BEAM_KEYWORD) && { beam: toBeam({ colors, floats }) }),
  ...(floats[GlowShaderProperty.FarFade] && {
    farFade: {
      length: floats[GlowShaderProperty.FarFadeLength] ?? 0,
      start: floats[GlowShaderProperty.FarFadeStart] ?? 0,
    },
  }),
  ...(floats[GlowShaderProperty.DestinationBlend] === COVERING_DESTINATION_BLEND && { isCovering: true }),
  ...(keywords.includes(FACING_KEYWORD) && { isFacing: true }),
});
