import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures of a layer laid over a material's own surface, such as snow, each undefined where the material names
// None: the layer's own, and the mask whose blue is how high it stands
export interface CoverTextures {
  mask?: Texture | undefined;
  texture?: Texture | undefined;
}
