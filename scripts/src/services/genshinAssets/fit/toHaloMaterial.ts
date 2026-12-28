import type { HaloMaterial, SceneMaterial } from "genshin-engine";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";

const COVERING_DESTINATION_BLEND = 10;
const FACING_KEYWORD = "ENABLE_FACE_CAMERA_ON";
// How a glow material draws its discs, from what it states of them all: whether they turn to the camera, whether they
// Fade out past a distance, and whether they are blended over what is behind them, by Unity's one less the source's
// Alpha. What each disc sets for itself is `toHaloLight`'s
export const toHaloMaterial = ({ floats, keywords }: Pick<SceneMaterial, "floats" | "keywords">): HaloMaterial => ({
  ...(floats[GlowShaderProperty.FarFade] && {
    farFade: {
      length: floats[GlowShaderProperty.FarFadeLength] ?? 0,
      start: floats[GlowShaderProperty.FarFadeStart] ?? 0,
    },
  }),
  ...(floats[GlowShaderProperty.DestinationBlend] === COVERING_DESTINATION_BLEND && { isCovering: true }),
  ...(keywords.includes(FACING_KEYWORD) && { isFacing: true }),
});
