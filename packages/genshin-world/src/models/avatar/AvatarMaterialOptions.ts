import type { CharacterMaterialOptions } from "genshin-engine";
import type { Texture } from "three";

export interface AvatarMaterialOptions extends Pick<CharacterMaterialOptions, "lightUniforms" | "rampTexture"> {
  // Each texture file the export holds, decoded, by its file name
  textureFileMap: ReadonlyMap<string, Texture>;
}
