import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The textures the cracked ice shader colours a surface by (`IceShaderProperty`), each undefined where its material has
// None: the detail of its top from near and from afar, of its sides and of its shape, and what lies under its top
export interface IceTextures {
  near?: Texture | undefined;
  side?: Texture | undefined;
  structure?: Texture | undefined;
  top?: Texture | undefined;
  underlayer?: Texture | undefined;
}
