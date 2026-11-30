import type { Texture } from "three";

// Only a pack's own textures are decoded from a bitmap, so the world's ramps, shared by every model, are left alive
export const checkIsPackTexture = (texture: null | Texture | undefined): texture is Texture<ImageBitmap> =>
  texture?.image instanceof ImageBitmap;
