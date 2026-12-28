import type { HaloMaterial, SceneMaterial } from "genshin-engine";

import { GlowShaderProperty } from "#src/models/genshinAssets/fit/GlowShaderProperty";

const COVERING_DESTINATION_BLEND = 10;
const FACING_KEYWORD = "ENABLE_FACE_CAMERA_ON";
// A material whose discs each take their colour and strength from the game's tables, as its name says
const TABLED_MATERIAL_REGEX = /_MPB_/u;
// How a glow material draws its discs, from what it states: its fades by distance and by depth, and whether it is
// Blended over what is behind it, by Unity's one less the source's alpha. Its strength is its discs' only where the
// Tables hold none of their own
export const toHaloMaterial = ({
  floats,
  keywords,
  name,
}: Pick<SceneMaterial, "floats" | "keywords" | "name">): HaloMaterial => ({
  depthFade: floats[GlowShaderProperty.DepthFade] ?? 0,
  ...(floats[GlowShaderProperty.FarFade] && {
    farFade: {
      length: floats[GlowShaderProperty.FarFadeLength] ?? 0,
      start: floats[GlowShaderProperty.FarFadeStart] ?? 0,
    },
  }),
  ...(floats[GlowShaderProperty.DestinationBlend] === COVERING_DESTINATION_BLEND && { isCovering: true }),
  ...(keywords.includes(FACING_KEYWORD) && { isFacing: true }),
  nearFade: {
    length: floats[GlowShaderProperty.NearFadeLength] ?? 0,
    start: floats[GlowShaderProperty.NearFadeStart] ?? 0,
  },
  ...(!TABLED_MATERIAL_REGEX.test(name) && { opacity: floats[GlowShaderProperty.Alpha] ?? 1 }),
});
