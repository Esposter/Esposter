import type { GlyphLayer } from "genshin-world";

import { computeToneOpacities } from "#src/services/genshinAssets/loadingScreens/computeToneOpacities";
import { EMBLEM_TONE_SPLITS, EMBLEM_TRACE_SCALE } from "#src/services/genshinAssets/loadingScreens/constants";
import { GLYPH_PATH_DECIMALS, GLYPH_SIZE } from "#src/services/genshinAssets/skillGlyphs/constants";
import { traceMask } from "#src/services/genshinParity/shared/traceMask";
import sharp from "sharp";

// A loading screen's emblem as shapes of our own, one for each tone of its alpha, on a glyph's 128 unit square. The
// Picture is a white mark on nothing, so its alpha is the mark
export const traceEmblem = async (path: string): Promise<GlyphLayer[]> => {
  const { height, width } = await sharp(path).metadata();
  const size = Math.max(height, width) * EMBLEM_TRACE_SCALE;
  const alpha = await sharp(path)
    .ensureAlpha()
    .resize(size, size, { background: { alpha: 0, b: 0, g: 0, r: 0 }, fit: "contain", kernel: "lanczos3" })
    .extractChannel("alpha")
    .raw()
    .toBuffer();
  const shares = Float32Array.from(alpha, (value) => value / 255);
  const opacities = computeToneOpacities(shares, EMBLEM_TONE_SPLITS);
  return EMBLEM_TONE_SPLITS.flatMap((split, index) => {
    const tonePath = traceMask(
      Uint8Array.from(shares, (share) => Number(share > split)),
      size,
      size,
      { decimals: GLYPH_PATH_DECIMALS, unitsPerPixel: GLYPH_SIZE / size },
    ).join(" ");
    const opacity = opacities[index];
    return tonePath && opacity ? [{ opacity, path: tonePath }] : [];
  });
};
