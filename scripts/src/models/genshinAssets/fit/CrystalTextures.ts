import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures a crystal's own light is read from: its two layers of ice, the mask of how much of each shows, and the
// Mask of its surface, whose alpha is where it emits
export interface CrystalTextures {
  firstLayer: Texture;
  layerMask: Texture;
  mask: Texture;
  secondLayer: Texture;
}
