import type { FamilyTexture } from "#src/models/genshinAssets/palette/FamilyTexture";
import type { Vector } from "#src/models/shared/Vector";

import { BYTE } from "#src/services/shared/constants";
import { toLinear } from "#src/services/shared/toLinear";
import sharp from "sharp";

// The texels a diffuse texture is reduced to before its colours are read, the same size a fit takes its albedo at
const PALETTE_SAMPLE_SIZE = 64;
// The linear colour of every texel of a set of diffuse textures, pooled, so a family's colour counts each texture's
// Texels alike whatever its size. A texel its alpha covers at zero is skipped, so a cut-out's transparent texels never
// Colour the family, and a texture with fewer than three channels paints its texels grey, from its first channel. Each
// Texel is read under its material's tint, the colour the game draws it in
export const readFamilyTexels = async (textures: readonly FamilyTexture[]): Promise<Vector[]> => {
  const texelsPerTexture = await Promise.all(
    textures.map(async ({ getTint, path }) => {
      const { data, info } = await sharp(path)
        .resize(PALETTE_SAMPLE_SIZE, PALETTE_SAMPLE_SIZE, { fit: "fill" })
        .raw()
        .toBuffer({ resolveWithObject: true });
      const hasAlpha = info.channels === 2 || info.channels === 4;
      const colourChannels = hasAlpha ? info.channels - 1 : info.channels;
      const texels: Vector[] = [];
      for (let texel = 0; texel < info.width * info.height; texel++) {
        const offset = texel * info.channels;
        const alpha = hasAlpha ? (data[offset + info.channels - 1] ?? 0) / BYTE : 1;
        if (alpha === 0) continue;
        const colourAt = (channel: number) =>
          toLinear((data[offset + Math.min(channel, colourChannels - 1)] ?? 0) / BYTE);
        const [red, green, blue] = getTint?.(alpha) ?? [1, 1, 1];
        texels.push([colourAt(0) * red, colourAt(1) * green, colourAt(2) * blue]);
      }
      return texels;
    }),
  );
  return texelsPerTexture.flat();
};
