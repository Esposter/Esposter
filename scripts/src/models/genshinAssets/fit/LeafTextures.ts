import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures the leaf shader colours a card by, each undefined where its material has none: the colours laid over its
// Leaves, its masks, and the table of palettes its species' own is read from
export interface LeafTextures {
  diffuse?: Texture | undefined;
  masks?: Texture | undefined;
  palettes?: Texture | undefined;
}
