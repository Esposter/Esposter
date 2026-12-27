// The names the shader of the ledges sculpted over the terrain reads a material's textures and values by, as its export
// Writes them. Each of its three layers' own names end in the layer's number, from one
export const TerrainShaderProperty = { Splat: "_SplatMap", Tint: "_TintMap", TintGain: "_TintEnhanceFactor" } as const;
export type TerrainShaderProperty = (typeof TerrainShaderProperty)[keyof typeof TerrainShaderProperty];
