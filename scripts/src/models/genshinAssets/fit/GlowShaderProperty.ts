// The properties of the game's glow shader and its ray's that a halo is read from: its light, the share of the fog it
// Is seen through, how far behind it what stands there fades it, how soon it fades edge on, and where it fades in,
// Grows to its size and, for one with a far fade, fades out again as the camera leaves it. A ray's light is its even
// Texture's, its streaks' and its ramp's, each with its strength or its tiling
export const GlowShaderProperty = {
  Alpha: "_Alpha",
  BeamLight: "_BaseTexAlphaBrightness",
  BeamRampTiling: "_MaskTexST_CopyID_1",
  BeamStreakLight: "_MaskTexBrightness",
  BeamStreakTiling: "_MaskTexST",
  Color: "_Color",
  DayRamp: "_DayColor",
  DepthFade: "_DepthThresh",
  DestinationBlend: "_DstBlendMode",
  EdgeFade: "_AlphaSoftedgeScale",
  EdgePower: "_AlphaSoftedgePower",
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
