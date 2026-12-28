import type { CoverTextures } from "#src/models/genshinAssets/fit/CoverTextures";
import type { MaterialTextures } from "#src/models/genshinAssets/fit/MaterialTextures";
import type { Except } from "type-fest";

// The exported files of the textures a material names, in the shape its textures are read into
export type MaterialTextureNames = { covers: Record<keyof CoverTextures, string | undefined>[] } & Record<
  keyof Except<MaterialTextures, "covers">,
  string | undefined
>;
