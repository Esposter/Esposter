import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { DISPLAY_WIDTH } from "#src/services/genshinParity/passes/constants";
import { checkIsScoredPixel } from "#src/services/genshinParity/shared/checkIsScoredPixel";

// The pixels of the display frame inside the reference's scored region, the region scaled to the display width, or all
// Of them where the reference names none
export const getDisplayScoredMask = (
  region: ParityReference["region"],
  referenceWidth: number,
  displayHeight: number,
): Uint8Array => {
  if (!region) return new Uint8Array(DISPLAY_WIDTH * displayHeight).fill(1);
  return Uint8Array.from({ length: DISPLAY_WIDTH * displayHeight }, (_value, pixel) =>
    Number(checkIsScoredPixel(region, referenceWidth, pixel, DISPLAY_WIDTH)),
  );
};
