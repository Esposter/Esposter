import type { Page } from "playwright";

import { removeBloom } from "#src/services/genshinParity/display/removeBloom";
import { readPageFunction } from "#src/services/genshinParity/shared/readPageFunction";
import { readRawRgb } from "#src/services/genshinParity/shared/readRawRgb";
import { Matrix3 } from "three";
import { z } from "zod";

// A frame of the page's scene, a reference or a shot of the page, as raw red, green and blue bytes without the game's
// Bloom (`removeBloom`), under the white balance the scene passes through. Every solve that takes a frame's colour back
// To the scene's reads it through here, but for the curve's and the white balance's own (`readDisplaySamples`). It also
// Returns the frame's scored mask, one byte a pixel, so a caller that needs it does not build it again
export const readUnbloomedRgb = async (
  page: Page,
  image: Buffer,
  {
    checkIsScored,
    height,
    width,
  }: { checkIsScored: (pixel: number, width: number) => boolean; height: number; width: number },
): Promise<{ reference: Buffer; scored: Uint8Array }> => {
  const whiteBalance = new Matrix3().fromArray(
    await readPageFunction(page, "getSceneWhiteBalance", z.array(z.number())),
  );
  const scored = Uint8Array.from({ length: width * height }, (_value, pixel) => Number(checkIsScored(pixel, width)));
  return {
    reference: removeBloom(await readRawRgb(image, width, height), { height, width }, scored, whiteBalance),
    scored,
  };
};
