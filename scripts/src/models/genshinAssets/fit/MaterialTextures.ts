import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures a part's material paints its surface with, each undefined where it has none: its own and its mask, whose
// Blue is how high it stands and whose alpha where it glows, the ones laid over it, such as snow's, and the tint its
// Room takes through the day, for a window
export interface MaterialTextures {
  base?: Texture | undefined;
  cover?: Texture | undefined;
  coverMask?: Texture | undefined;
  mask?: Texture | undefined;
  roomTint?: Texture | undefined;
}
