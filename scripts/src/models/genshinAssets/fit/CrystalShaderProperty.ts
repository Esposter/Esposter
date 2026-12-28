// The names the game's crystal shader reads by, as a material's export writes them: two layers of ice that drift over
// It, the second's every name ending in `SecondLayer`, each a colour tinted between two by a channel of its texture;
// The mask that says how much of each layer shows; the crystal's own emission; and the glow its edges give off
export const CrystalShaderProperty = {
  EmissionColor: "_MagicEmissionColor",
  EmissionStrength: "_MagicEmissionStrength",
  LayerChannel: "_ColorChannelSwitch_Lite",
  LayerColor: "_BaseColor_Lite",
  LayerDarkTint: "_TintColor2_Lite",
  LayerLightTint: "_TintColor1_Lite",
  LayerMask: "_GlobalMagicMask",
  LayerTexture: "_BaseTex_Lite",
  LayerTintScale: "_TintScaler_Lite",
  RimColor: "_RGColor",
  RimPower: "_RGPower",
  RimStrength: "_RGStrength",
  SecondLayer: "_CopyID_1",
} as const;
export type CrystalShaderProperty = (typeof CrystalShaderProperty)[keyof typeof CrystalShaderProperty];
