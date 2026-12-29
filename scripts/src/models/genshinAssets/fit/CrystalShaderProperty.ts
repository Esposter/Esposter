// The names the game's crystal shaders read by, as a material's export writes them. A crystal has two layers of ice, in
// One of two forms: layers that drift over it, the second's every name ending in `SecondLayer`, each a colour tinted
// Between two by a channel of its texture; or layers that lie under it at a depth, both read off one texture, each
// Between a dark and a light colour. Beside them are the mask that says how much of each shows, the crystal's own
// Emission, the glow its edges give off, and the cube map seen through it, with the most light it passes. A channel is
// Counted from one, and 0 is no mask at all. `EmissionChannel` and `RimVertexMask` read the vertices' colour,
// `IceMaskChannel` and `RimMaskChannel` the mask
export const CrystalShaderProperty = {
  CubeMap: "_MagicCubeMap",
  CubeMaskChannel: "_MagicCubeIDChannel",
  CubeMaxLight: "_EnvMaxRefractLight",
  DeepChannel: "_MagicShapeChannelB",
  DeepColor: "_ParaColorB",
  DeepDarkColor: "_ParaColorBMin",
  DeepLayer: "_EnableSecondPara",
  EmissionChannel: "_MagicEmissionVColorChannel",
  EmissionColor: "_MagicEmissionColor",
  EmissionPaintShare: "_MagicMulAlbedo",
  EmissionStrength: "_MagicEmissionStrength",
  IceBlend: "_ParaBlendMethod",
  IceMaskChannel: "_MagicMaskChannelPara",
  IceStrength: "_ParaIntensity",
  IceTexture: "_GlobalMagicBaseTex",
  LayerChannel: "_ColorChannelSwitch_Lite",
  LayerColor: "_BaseColor_Lite",
  LayerDarkTint: "_TintColor2_Lite",
  LayerLightTint: "_TintColor1_Lite",
  LayerMask: "_GlobalMagicMask",
  LayerTexture: "_BaseTex_Lite",
  LayerTintScale: "_TintScaler_Lite",
  PaintLoss: "_MagicBlackenAlbedo",
  RimColor: "_RGColor",
  RimMaskChannel: "_MaskChannelRim",
  RimPower: "_RGPower",
  RimStrength: "_RGStrength",
  RimVertexMask: "_VertColorMaskChannel",
  RimVertexShare: "_UseVertColorMask",
  SecondLayer: "_CopyID_1",
  ShallowChannel: "_MagicShapeChannelA",
  ShallowColor: "_ParaColorA",
  ShallowDarkColor: "_ParaColorAMin",
} as const;
export type CrystalShaderProperty = (typeof CrystalShaderProperty)[keyof typeof CrystalShaderProperty];
