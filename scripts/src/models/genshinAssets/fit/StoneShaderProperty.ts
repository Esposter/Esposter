// The names the game's stone shader reads a material's textures, colours and switches by, as its export writes them.
// Its cliffs, its rocks and its trees' snow are drawn by it. The normal map's blue channel says where a point falls
// Between the three colours, which a stone with its ramp off leaves for its own texture's, and its alpha how thick the
// Stone is there where the material has no thickness map. The layers over it are `STONE_LAYERS`, and where its snow
// Lies is `CoverMaskProperty`'s
export const StoneShaderProperty = {
  AoColorOffset: "_AoColorOffset",
  AoRange: "_AoRange",
  AoSoftness: "_AoSoft",
  AoStrength: "_AoStrength",
  BaseColor: "_LerpColorBase",
  CoverTint: "_CoverTint",
  DarkColor: "_LerpColorB",
  Diffuse: "_StoneDiffuse",
  HeightContrast: "_HeightBlendContrast",
  HeightInversion: "_InverseHeightBlend",
  HeightOffset: "_HeightBlendOffset",
  HeightSpread: "_HeightBlendSpread",
  IceBlend: "_TransmissionBlendIntensity",
  IceColorPrefix: "_TransmissionColor_",
  IceHeightBlend: "_HeightmapTransmissionBlendStrength",
  LightColor: "_LerpColorA",
  Normal: "_StoneNormal",
  NormalTiling: "_TexST",
  Thickness: "_StoneTransmissionTex",
  ThicknessColorOffset: "_ThicknessColorOffset",
  ThicknessRange: "_ThicknessRange",
  ThicknessSoftness: "_ThicknessSoft",
  ThicknessStrength: "_ThicknessStrength",
  UncoveredTint: "_NoneCoverAreaTint",
} as const;
export type StoneShaderProperty = (typeof StoneShaderProperty)[keyof typeof StoneShaderProperty];
