// The names the game's effect shader reads a see-through, glowing surface by, as its material's export writes them: a
// Body with an end that takes a colour of its own, three textures that drift over it, and the light its rim gives off.
// `BodyChannel` and `EndsChannel` name a channel of the vertices' colour counted from nought, `SecondChannel` and
// `ThirdChannel` one counted from one, where nought is all of it
export const EffectShaderProperty = {
  Body: "_FresnelBaseColor_6",
  BodyChannel: "_VertexColorMaskSwitch",
  BodyStrength: "_EffectBlendOpacity",
  Ends: "_FresnelEndsBaseColor_6",
  EndsChannel: "_EndsColorMaskSwitch",
  FirstBrightness: "_BaseTexAlphaBrightness",
  FirstColor: "_BaseColor",
  FirstTexture: "_BaseTex",
  LitShare: "_ApplyLight",
  Rim: "_FresnelColor",
  RimBody: "_FresnelColorB",
  RimEnds: "_FresnelColorC",
  RimPower: "_FresnelPower",
  RimStrength: "_FresnelScale",
  SecondBrightness: "_BaseTexBAlphaBrightness",
  SecondChannel: "_BaseTexB_VertexColorChannelSwitch",
  SecondColor: "_BaseColorB",
  SecondTexture: "_BaseTexB",
  ThirdBrightness: "_BaseTexCAlphaBrightness",
  ThirdChannel: "_BaseTexC_VertexColorChannelSwitch",
  ThirdColor: "_BaseColorC",
  ThirdDarkTint: "_BaseTexCTintColor2",
  ThirdLightTint: "_BaseTexCTintColor1",
  ThirdTexture: "_BaseTexC",
} as const;
export type EffectShaderProperty = (typeof EffectShaderProperty)[keyof typeof EffectShaderProperty];
