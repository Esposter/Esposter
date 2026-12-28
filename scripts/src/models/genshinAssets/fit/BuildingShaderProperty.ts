// The names the game's building shader reads a material's textures, colours and switches by, as its export writes them.
// `DiffuseTexture` is a material's own texture or, for one whose own is a sheet, `LayeredDiffuseTexture`, the first
// Layer over it, the sheet's tint named for its quadrant after `LayeredTintPrefix`. A further layer's names and those
// Of how it is blended are these with an ending each (`getCoverLayers`). Each layer's mask holds how high it stands in
// Blue and where it glows in alpha. What a lamp gives off is tinted by its own paint as far as `EmissionPaintShare`
// Says, and shows as the vertices are painted for it in `EmissionChannel`, counted from one. A window's room has a
// Light of its own, of `RoomColor` at `RoomIntensity` over `RoomRange`, that comes on with the night as far as
// `RoomNightShare` says, and a picture, `RoomTexture`, brightened by `RoomBrightness` and tinted through the day by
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
  DiffuseTiling: "_DiffuseTexST",
  DiffuseTint: "_DiffuseColor",
  EmissionChannel: "_EmissionVColorChannel",
  EmissionColor: "_EmissionColor",
  EmissionPaintShare: "_MulAlbedo",
  EmissionStrength: "_EmissionStrength",
  EmissionType: "Emission_Type",
  HeightContrast: "_HeightContrast",
  HeightInversion: "_InverseHeight",
  HeightOffset: "_HeightOffset",
  HeightSpread: "_HeightSpread",
  LampColor: "_LampColor",
  LayeredDetailMask: "_SbpDetailMask",
  LayeredDiffuseTexture: "_SbpDiffuseTex",
  LayeredTintMaskMode: "_SbpUseAlphaMode",
  LayeredTintMasks: "_SbpUseAlphaSplit",
  LayeredTintPrefix: "_SbpDiffuseColor",
  RoomBrightness: "_InteriorColorMultiplier",
  RoomColor: "_InteriorLightColor0",
  RoomIntensity: "_InteriorLightIntensity0",
  RoomNightShare: "_InteriorLightAttenTOD",
  RoomRange: "_InteriorLightRange0",
  RoomTexture: "_InteriorTex",
  RoomTintTexture: "_InteriorTintRampTex",
  StatueEmission: "_EnableEmission",
  StatueEmissionMask: "_MainMaskMapRSmoothnessGMetallicBBlendAEmission",
  StatueEmissionStrength: "_EmissionStrenght",
  Transparency: "_Transparency",
} as const;
export type BuildingShaderProperty = (typeof BuildingShaderProperty)[keyof typeof BuildingShaderProperty];
