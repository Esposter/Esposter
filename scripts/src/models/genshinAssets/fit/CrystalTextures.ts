import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures a crystal's own light is read from, each undefined where its material names none: its two layers of ice,
// Or the one both are read off, the mask of how much of each shows, the mask of its surface, whose alpha is where it
// Emits, and the cube map seen through it, its six faces side by side
export interface CrystalTextures {
  cube?: Texture | undefined;
  firstLayer?: Texture | undefined;
  ice?: Texture | undefined;
  layerMask?: Texture | undefined;
  mask?: Texture | undefined;
  secondLayer?: Texture | undefined;
}
