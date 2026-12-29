import { takeOne } from "@esposter/shared";
import { computeGradeLut, NEUTRAL_GRADE_OPTIONS } from "genshin-engine";

const COLOR_CHANNELS = 3;
const TEXEL_CHANNELS = 4;
const BYTE_BITS = 8;
// A grade's published colours as the cube the engine blends: each texel's red, green and blue over the neutral cube's
// Own, whose alpha is whole
export const toGradeLut = (colors: readonly number[]): Uint8Array =>
  computeGradeLut(NEUTRAL_GRADE_OPTIONS).map((value, index) => {
    const channel = index % TEXEL_CHANNELS;
    return channel < COLOR_CHANNELS
      ? takeOne(colors, Math.floor(index / TEXEL_CHANNELS)) >> (BYTE_BITS * (COLOR_CHANNELS - 1 - channel))
      : value;
  });
