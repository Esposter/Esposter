import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures a crystal's own light is read from, each undefined where its material names none: its two layers of ice,
// Or the one both are read off, the mask of how much of each shows, and the mask of its surface, whose alpha is where
// It emits
export interface CrystalTextures {
  firstLayer?: Texture | undefined;
  ice?: Texture | undefined;
  layerMask?: Texture | undefined;
  mask?: Texture | undefined;
  secondLayer?: Texture | undefined;
}
