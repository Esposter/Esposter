// The properties of the game's glow shader that a halo is read from: its light, the share of the fog it is seen
// Through, how far behind it what stands there fades it, how soon it fades edge on, and where it fades in, grows to its
// Size and, for one with a far fade, fades out again as the camera leaves it
export const GlowShaderProperty = {
  Alpha: "_Alpha",
  Color: "_Color",
  DayRamp: "_DayColor",
  DepthFade: "_DepthThresh",
  DestinationBlend: "_DstBlendMode",
  EdgeFade: "_AlphaSoftedgeScale",
  FarFade: "_AlphaFadeDistanceTwoWayToggle",
  FarFadeLength: "_AlphaFadeDistanceTwoWay",
  FarFadeStart: "_AlphaFadeOffsetTwoWay",
  FogShare: "_ApplyFog",
  NearFadeLength: "_AlphaFadeDistance",
  NearFadeStart: "_AlphaFadeOffset",
  SizeFadeLength: "_SizeCameraFadeScale",
  SizeFadeStart: "_SizeCameraFadeOffset",
} as const;
export type GlowShaderProperty = (typeof GlowShaderProperty)[keyof typeof GlowShaderProperty];
