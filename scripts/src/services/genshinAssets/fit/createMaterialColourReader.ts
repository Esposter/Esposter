import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { createDiffuseTint } from "#src/services/genshinAssets/palette/createDiffuseTint";
import { MAIN_COLOUR_PROPERTY, MAIN_TEXTURE_SLOT } from "#src/services/genshinAssets/shared/constants";
import { BYTE } from "#src/services/shared/constants";
import { toLinear } from "#src/services/shared/toLinear";

// The slot the game's building shader reads its diffuse texture from, and its older layered one's
const DIFFUSE_TEXTURE_SLOTS = ["_DiffuseTex", "_SbpDiffuseTex"] as const;
// The texture a part's material paints its surface with, by its exported file's name. A material with no texture
// Of its own, such as a window's, whose one texture is the dirt on it, is drawn in its main colour alone
export const getDiffuseTextureName = ({ textures }: SceneMaterial): string | undefined =>
  [...DIFFUSE_TEXTURE_SLOTS, MAIN_TEXTURE_SLOT].map((slot) => textures[slot]?.name).find(Boolean);
// The colour a part's material draws a point of its texture in, in linear light: the texel under the tint its
// Shader reads, which is the building shader's own (`createDiffuseTint`) or, for any other, the material's main colour
export const createMaterialColourReader = (
  material: SceneMaterial,
  texture: Texture | undefined,
): ((uv: readonly [number, number]) => Vector) => {
  const [red = 1, green = 1, blue = 1] = material.colors[MAIN_COLOUR_PROPERTY] ?? [];
  if (!texture) return () => [red, green, blue];
  const isBuildingShader = DIFFUSE_TEXTURE_SLOTS.some((slot) => material.textures[slot]);
  const getDiffuseTint = createDiffuseTint(material);
  return (uv) => {
    const { colour, coverage } = sampleSurfaceTexture(texture, uv);
    const [tintRed, tintGreen, tintBlue] = isBuildingShader ? getDiffuseTint(coverage) : [red, green, blue];
    return [
      toLinear(colour[0] / BYTE) * tintRed,
      toLinear(colour[1] / BYTE) * tintGreen,
      toLinear(colour[2] / BYTE) * tintBlue,
    ];
  };
};
