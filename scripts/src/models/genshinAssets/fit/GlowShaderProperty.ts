// The properties of the game's glow shader that a halo's material is read from: how far behind a disc it fades out
// Over, and where it fades in and, for one with a far fade, out again as the camera leaves it
export const GlowShaderProperty = {
  Alpha: "_Alpha",
  DepthFade: "_DepthThresh",
  DestinationBlend: "_DstBlendMode",
  FarFade: "_AlphaFadeDistanceTwoWayToggle",
  FarFadeLength: "_AlphaFadeDistanceTwoWay",
  FarFadeStart: "_AlphaFadeOffsetTwoWay",
  NearFadeLength: "_AlphaFadeDistance",
  NearFadeStart: "_AlphaFadeOffset",
} as const;
export type GlowShaderProperty = (typeof GlowShaderProperty)[keyof typeof GlowShaderProperty];
