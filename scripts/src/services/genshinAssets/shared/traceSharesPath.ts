import { GLYPH_PATH_DECIMALS, GLYPH_SIZE } from "#src/services/genshinAssets/skillGlyphs/constants";
import { traceMask } from "#src/services/genshinParity/shared/traceMask";

// The shape a square picture's shares above a split make, as one filled path on a glyph's 128 unit square
export const traceSharesPath = (shares: Float32Array, split: number, size: number): string =>
  traceMask(
    Uint8Array.from(shares, (share) => Number(share > split)),
    size,
    size,
    { decimals: GLYPH_PATH_DECIMALS, unitsPerPixel: GLYPH_SIZE / size },
  ).join(" ");
