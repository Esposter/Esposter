import type { CoverTextures } from "#src/models/genshinAssets/fit/CoverTextures";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures a part's material paints its surface with, each undefined where it has none: its own and its mask, whose
// Blue is how high it stands and whose alpha where it glows, those of each layer over it (`getCoverLayers`), and for a
// Window the picture of its room and the tint that room takes through the day
export interface MaterialTextures {
  base?: Texture | undefined;
  covers?: CoverTextures[] | undefined;
  mask?: Texture | undefined;
  room?: Texture | undefined;
  roomTint?: Texture | undefined;
}
