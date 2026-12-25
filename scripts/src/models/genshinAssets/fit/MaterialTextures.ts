import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures a part's material paints its surface with, each undefined where it has none: its own, the one laid over
// It, such as snow, the mask of where it glows, and the tint its room takes through the day, for a window
export interface MaterialTextures {
  base?: Texture | undefined;
  cover?: Texture | undefined;
  glowMask?: Texture | undefined;
  roomTint?: Texture | undefined;
}
