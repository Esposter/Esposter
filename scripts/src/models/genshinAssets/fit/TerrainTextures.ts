import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures the terrain mesh shader colours a surface by, each undefined where its material has none: its layers' in
// The order of `TERRAIN_LAYERS`, how much of each lies at a point, and the tint over them
export interface TerrainTextures {
  layers: readonly (Texture | undefined)[];
  splat?: Texture | undefined;
  tint?: Texture | undefined;
}
