import type { Texture } from "#src/models/genshinAssets/fit/Texture";

// The three textures the effect shader drifts over a surface (`EffectShaderProperty`), each undefined where its
// Material has none. The third is a mask: its red is how far its tint is the light one, and its green how much of it
// Shows
export interface EffectTextures {
  first?: Texture | undefined;
  second?: Texture | undefined;
  third?: Texture | undefined;
}
