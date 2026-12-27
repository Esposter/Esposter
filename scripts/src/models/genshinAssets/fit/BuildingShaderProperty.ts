// The names the game's building shader reads a material's textures, colours and switches by, as its export writes them.
// `DiffuseTexture` is a plain material's own texture and, for one of two layers, the layer over it, whose own is
// `LayeredDiffuseTexture`, its tint named for its quadrant after `LayeredTintPrefix`. Each layer's mask holds how high
// It stands in blue and where it glows in alpha. A window's room has a light of its own, of `RoomColor` at
// `RoomIntensity` over `RoomRange`, and a picture brightened by `RoomBrightness` and tinted through the day by
// `RoomTintTexture`, midnight at either end. A statue's stone is drawn by a shader of its own, which reads its emission
// Under other names. A building's shader has a switch of the name `StatueEmission` too, which only turns its keyword
// On, so the misspelt strength is what tells a statue
export const BuildingShaderProperty = {
  BlendChannel: "_VertexBlendColorSwitch",
  BlendInversion: "_InvertBlend",
  BlendMethod: "_DiffuseBlendMethod",
  BlendShare: "_DiffuseBlendIntensity",
  BlendSource: "_BlendValueFrom",
  DetailMask: "_DetailMask",
  DiffuseTexture: "_DiffuseTex",
  EmissionColor: "_EmissionColor",
  EmissionStrength: "_EmissionStrength",
  EmissionType: "Emission_Type",
  HeightContrast: "_HeightContrast",
  HeightInversion: "_InverseHeight",
  HeightOffset: "_HeightOffset",
  HeightSpread: "_HeightSpread",
  LayeredDetailMask: "_SbpDetailMask",
  LayeredDiffuseTexture: "_SbpDiffuseTex",
  LayeredTintMaskMode: "_SbpUseAlphaMode",
  LayeredTintMasks: "_SbpUseAlphaSplit",
  LayeredTintPrefix: "_SbpDiffuseColor",
  RoomBrightness: "_InteriorColorMultiplier",
  RoomColor: "_InteriorLightColor0",
  RoomIntensity: "_InteriorLightIntensity0",
  RoomRange: "_InteriorLightRange0",
  RoomTintTexture: "_InteriorTintRampTex",
  StatueEmission: "_EnableEmission",
  StatueEmissionMask: "_MainMaskMapRSmoothnessGMetallicBBlendAEmission",
  StatueEmissionStrength: "_EmissionStrenght",
  Transparency: "_Transparency",
} as const;
export type BuildingShaderProperty = (typeof BuildingShaderProperty)[keyof typeof BuildingShaderProperty];
