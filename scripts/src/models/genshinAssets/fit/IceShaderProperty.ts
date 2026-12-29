// The names the game's cracked ice shader reads a material's textures and colours by, as its export writes them. Its
// Floes, its icebergs and its blue rocks are drawn by it. Each of its detail maps holds a normal in its red and green
// And how light the ice is in its blue: the top's from afar, the sides', and the shape's own over both, whose alpha is
// The height its snow lies by. A sheet of sea ice, which has no sides, names a map of its own laid over it whole, whose
// Alpha is where its snow lies
export const IceShaderProperty = {
  Dark: "_CrackTotalTintDark",
  Light: "_CrackTotalTintLit",
  NearDetail: "_NearCrackNDH",
  SheetTint: "_CoverDiffuse",
  Side: "_SideTint",
  SideDetail: "_SideNDHNear",
  SideTiling: "_SideST",
  SideUnderlayer: "_SideUnderlayerTint",
  StructureDetail: "_StructureNDH",
  StructureGlow: "_SideTransTint",
  TopChannel: "_VertColorSwitch",
  TopDetail: "_FarNDH",
  TopEdge: "_CoverOffsetScale",
  Underlayer: "_UnderlayerMask",
  UnderlayerTint: "_UnderlayerTint",
} as const;
export type IceShaderProperty = (typeof IceShaderProperty)[keyof typeof IceShaderProperty];
