import type { IceTextures } from "#src/models/genshinAssets/fit/IceTextures";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures the cracked ice shader colours a sheet of sea ice by: those of its top, and the map laid over it whole
export interface SheetTextures extends Pick<IceTextures, "near" | "top" | "underlayer"> {
  sheet: Texture;
}
