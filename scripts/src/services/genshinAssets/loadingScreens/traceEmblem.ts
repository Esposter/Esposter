import type { GlyphLayer } from "genshin-world";

import { computeToneOpacities } from "#src/services/genshinAssets/loadingScreens/computeToneOpacities";
import { EMBLEM_TONE_SPLITS, EMBLEM_TRACE_SCALE } from "#src/services/genshinAssets/loadingScreens/constants";
import { traceSharesPath } from "#src/services/genshinAssets/shared/traceSharesPath";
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
    const tonePath = traceSharesPath(shares, split, size);
    const opacity = opacities[index];
    return tonePath && opacity ? [{ opacity, path: tonePath }] : [];
  });
};
