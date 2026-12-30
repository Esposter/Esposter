import { NOISE_SLOPE_RANGE, NOISE_VOLUME_CELL_SAMPLES } from "#src/noise/constants";
import { createNoiseVolume } from "#src/noise/createNoiseVolume";
import { takeOne } from "#src/services/shared/takeOne";
import { describe, expect, test } from "vitest";

describe(createNoiseVolume, () => {
  const CELLS = 3;
  const SIDE = CELLS * NOISE_VOLUME_CELL_SAMPLES;
  const SNORM_MAX = 127;
  // What a difference across two samples strays from the slope between them, in cells of change a cell
  const TOLERANCE = 0.2;

  test("holds the slope of its own noise along each axis, across its repeating sides", () => {
    expect.hasAssertions();

    const volume = createNoiseVolume(CELLS, 0);
    const strides = [1, SIDE, SIDE ** 2];
    let widest = 0;
    for (let sample = 0; sample < SIDE ** 3; sample++)
      for (const [axis, stride] of strides.entries()) {
        const place = Math.floor(sample / stride) % SIDE;
        const readNoise = (step: number): number =>
          takeOne(volume, (sample + (((place + step + SIDE) % SIDE) - place) * stride) * 4 + 3) / SNORM_MAX;
        const difference = ((readNoise(1) - readNoise(-1)) * NOISE_VOLUME_CELL_SAMPLES) / 2;
        const slope = (takeOne(volume, sample * 4 + axis) * NOISE_SLOPE_RANGE) / SNORM_MAX;
        widest = Math.max(widest, Math.abs(difference - slope));
      }

    expect(widest).toBeLessThan(TOLERANCE);
  });
});
