// The names the game's building shader reads a material's textures, colours and switches by, as its export writes them.
// `DiffuseTexture` is a plain material's own texture and, for one of two layers, the layer over it, whose own is
// `LayeredDiffuseTexture`, its tint named for its quadrant after `LayeredTintPrefix`. A blend's channel is read off the
// Vertices' colour only under `VERTEX_BLEND`. A window's room has a light of its own, of `RoomColor` at `RoomIntensity`
// Over `RoomRange`, and a picture brightened by `RoomBrightness` and tinted through the day by `RoomTintTexture`,
// Midnight at either end. A statue's stone is drawn by a shader of its own, which reads its emission under other names
export const BuildingShaderProperty = {
  BlendChannel: "_VertexBlendColorSwitch",
  BlendSource: "_BlendValueFrom",
  CoverOffset: "_CoverProjOffset",
  CoverSoftness: "_CoverSoft",
  DetailMask: "_DetailMask",
  DiffuseTexture: "_DiffuseTex",
  EmissionColor: "_EmissionColor",
  EmissionStrength: "_EmissionStrength",
  EmissionType: "Emission_Type",
  LayeredDetailMask: "_SbpDetailMask",
  LayeredDiffuseTexture: "_SbpDiffuseTex",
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
} as const;
export type BuildingShaderProperty = (typeof BuildingShaderProperty)[keyof typeof BuildingShaderProperty];
