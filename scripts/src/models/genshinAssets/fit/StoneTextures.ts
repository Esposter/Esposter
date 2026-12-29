import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures the stone shader colours a surface by, each undefined where its material has none: its own
// Colour, its normal map, its thickness map, and each layer's over it, in the order of `STONE_LAYERS`
export interface StoneTextures {
  diffuse?: Texture | undefined;
  layers: readonly (Texture | undefined)[];
  normal?: Texture | undefined;
  thickness?: Texture | undefined;
}
