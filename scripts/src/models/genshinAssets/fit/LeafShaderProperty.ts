// The names the game's tree leaf shader reads a material's textures, colours and values by, as its export writes them.
// Its texture is the four masks a leaf card is painted by: how light the leaf is, how much snow it holds, whether it is
// There at all, and whether it is leaf or twig. Its palettes are the table of `readLeafPalette`
export const LeafShaderProperty = {
  BranchColor: "_BranchColor",
  BranchOpenness: "_BranchDontUseAoColor",
  CutOff: "_CutOff",
  DarkColor: "_LeafColor",
  Diffuse: "_DiffuseTex",
  HollowColor: "_AOColor",
  IsDiffuse: "_UseDiffuseTex",
  LightColor: "_LeafColor2",
  Masks: "_MainTex",
  PaletteIndex: "_LUTIndex",
  Palettes: "_ColorSetLUT",
  SnowColor: "_SnowColor",
  SnowHollowOffset: "_SnowAOOffset",
  SnowHollowScale: "_SnowAOScale",
  SnowIntensity: "_SnowIntensity",
  SnowOffset: "_SnowOffset",
  SnowSoftness: "_SnowSoft",
  TopColor: "_TopColor",
  TopOffset: "_TopColorOffset",
  TopScale: "_TopColorScale",
} as const;
export type LeafShaderProperty = (typeof LeafShaderProperty)[keyof typeof LeafShaderProperty];
