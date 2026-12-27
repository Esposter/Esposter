import type { LeafPalette } from "#src/models/genshinAssets/fit/LeafPalette";
import type { Texture } from "#src/models/genshinAssets/fit/Texture";
import type { Vector } from "#src/models/shared/Vector";

import { sampleSurfaceTexture } from "#src/services/genshinAssets/fit/sampleSurfaceTexture";
import { BYTE } from "#src/services/shared/constants";
import { takeOne } from "@esposter/shared";

// The table holds five palettes a row, its first at the top, each this many texels wide
const ROW_PALETTE_COUNT = 5;
const PALETTE_TEXEL_COUNT = 6;
const CHANNEL_COUNT = 4;
// How the table packs what is no colour: a direction's axis runs from -1 to 1, and the top's scale and offset are each
// A twentieth of their own
const TOP_RANGE = 20;
// A species' palette out of the game's table of them, by its material's index, which counts from one. The shader reads
// The palette's texels end to end as one run of numbers, so a colour can lie across two of them. The top's direction is
// Read for its height alone, since a crown's leaves face every way round it
export const readLeafPalette = (palettes: Texture, paletteIndex: number): LeafPalette => {
  const index = Math.max(0, paletteIndex - 1);
  const v = 1 - (Math.floor(index / ROW_PALETTE_COUNT) + 1 / 2) / palettes.info.height;
  const values = Array.from({ length: PALETTE_TEXEL_COUNT }, (_texel, texel) => {
    const column = (index % ROW_PALETTE_COUNT) * PALETTE_TEXEL_COUNT + texel;
    const { colour, coverage } = sampleSurfaceTexture(palettes, [(column + 1 / 2) / palettes.info.width, v]);
    return [...colour.map((channel) => channel / BYTE), coverage];
  }).flat();
  const readVector = (offset: number): Vector => [
    takeOne(values, offset),
    takeOne(values, offset + 1),
    takeOne(values, offset + 2),
  ];
  const direction = readVector(4 * CHANNEL_COUNT).map((axis) => 2 * axis - 1);
  const scale = TOP_RANGE * takeOne(values, 3 * CHANNEL_COUNT + 3);
  return {
    dark: readVector(0),
    hollow: readVector(9),
    light: readVector(3),
    top: readVector(6),
    topOffset: TOP_RANGE * (takeOne(values, 4 * CHANNEL_COUNT + 3) - 1 / 2),
    topScale: (scale * takeOne(direction, 1)) / Math.hypot(...direction),
  };
};
