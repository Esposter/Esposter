import type { TrailFrameStats } from "#src/models/genshinParity/trail/TrailFrameStats";

import { RGB_CHANNEL_COUNT } from "#src/services/genshinParity/probe/constants";
import { checkIsTrailPixel } from "#src/services/genshinParity/trail/checkIsTrailPixel";

// The trail pixels of a `width` by `height` frame's RGB bytes, the runs they make along each row, and their sum
export const computeTrailFrameStats = (
  pixels: Uint8Array,
  width: number,
  height: number,
  seconds: number,
): TrailFrameStats => {
  const runs: number[] = [];
  const sum: [number, number, number] = [0, 0, 0];
  let area = 0;
  for (let row = 0; row < height; row++) {
    let run = 0;
    for (let column = 0; column < width; column++) {
      const offset = (row * width + column) * RGB_CHANNEL_COUNT;
      const red = pixels[offset] ?? 0;
      const green = pixels[offset + 1] ?? 0;
      const blue = pixels[offset + 2] ?? 0;
      if (checkIsTrailPixel(red, green, blue)) {
        run++;
        area++;
        sum[0] += red;
        sum[1] += green;
        sum[2] += blue;
      } else if (run > 0) {
        runs.push(run);
        run = 0;
      }
    }
    if (run > 0) runs.push(run);
  }
  return { area, runs, seconds, sum };
};
