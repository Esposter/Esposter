import type { Matrix3 } from "three";

import { computeBloom } from "#src/services/genshinParity/display/computeBloom";
import { CHANNELS } from "#src/services/genshinParity/shared/constants";
import { getPixelDisplayColor } from "#src/services/genshinParity/sky/getPixelDisplayColor";
import { BYTE } from "#src/services/shared/constants";
import { toSrgb } from "#src/services/shared/toSrgb";
import { takeOne } from "@esposter/shared";
import { toneMapGenshin, toSceneColor } from "genshin-engine";
import { Color } from "three";

// The curve is so near its white at a channel's last few bytes that they stand for any light at or over this one, the
// Light the bloom's intensity was read off the recordings with
const MAX_LIGHT = 4;
// Each step takes this share of what the scene and its bloom still stand over the frame, and this many leave less than
// A byte's rounding
const REMOVAL_STEP = 0.7;
const REMOVAL_STEP_COUNT = 6;
// A frame as the screen would show it without the game's bloom, as the raw RGB it is given in. The game adds the bloom
// To the scene before the white balance and the tone curve, so the frame is taken back through both, and the scene is
// The one that adds up to the frame with its own bloom (`computeBloom`), found step by step. A solve that reads a light
// Or a sky straight off a recording takes the bloom for the scene's own colour, and the scene then drawn blooms twice
export const removeBloom = (
  frame: Buffer,
  { height, width }: { height: number; width: number },
  scored: Uint8Array,
  whiteBalance: Matrix3,
): Buffer => {
  const pixelCount = width * height;
  const inverseWhiteBalance = whiteBalance.clone().invert();
  const color = new Color();
  const shown = CHANNELS.map(() => new Float32Array(pixelCount));
  for (let pixel = 0; pixel < pixelCount; pixel++) {
    toSceneColor(color.setRGB(...getPixelDisplayColor(frame, pixel)), color).applyMatrix3(inverseWhiteBalance);
    for (const [channel, value] of [color.r, color.g, color.b].entries()) takeOne(shown, channel)[pixel] = value;
  }
  const scene = shown.map((channelShown) => {
    let data = channelShown;
    for (let step = 0; step < REMOVAL_STEP_COUNT; step++) {
      const lights = data.map((value) => Math.min(value, MAX_LIGHT));
      const bloom = computeBloom({ data: lights, height, width }, scored);
      data = data.map(
        (value, pixel) => value + REMOVAL_STEP * (takeOne(channelShown, pixel) - value - takeOne(bloom, pixel)),
      );
    }
    return data;
  });
  const unbloomed = Buffer.alloc(frame.length);
  for (let pixel = 0; pixel < pixelCount; pixel++) {
    const [red = 0, green = 0, blue = 0] = scene.map((data) => takeOne(data, pixel));
    const { b, g, r } = color.setRGB(red, green, blue).applyMatrix3(whiteBalance);
    for (const [channel, value] of toneMapGenshin([r, g, b]).entries())
      unbloomed[pixel * 3 + channel] = Math.round(toSrgb(value) * BYTE);
  }
  return unbloomed;
};
