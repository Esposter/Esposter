import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures the stone shader colours a surface by, each undefined where its material has none: its normal map, its
// Thickness map, and each layer's over it, in the order of `STONE_LAYERS`
export interface StoneTextures {
  layers: readonly (Texture | undefined)[];
  normal?: Texture | undefined;
  thickness?: Texture | undefined;
}
