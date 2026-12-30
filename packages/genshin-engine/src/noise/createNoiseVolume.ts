import type { NoiseCellSample } from "#src/models/noise/NoiseCellSample";
import type { NoiseGradient } from "#src/models/noise/NoiseGradient";

import { blendRowSide } from "#src/noise/blendRowSide";
import { NOISE_SLOPE_RANGE, NOISE_VOLUME_CELL_SAMPLES } from "#src/noise/constants";
import { createSeededRandom } from "#src/random/createSeededRandom";
import { takeOne } from "#src/services/shared/takeOne";
import { MathUtils } from "three";

const CHANNELS = 4;
// Perlin's own gradients: the twelve directions to a cube's edges, four of them held twice to fill sixteen
const GRADIENTS: NoiseGradient[] = [
  [1, 1, 0],
  [-1, 1, 0],
  [1, -1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [-1, 0, 1],
  [1, 0, -1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, -1, 1],
  [0, 1, -1],
  [0, -1, -1],
  [1, 1, 0],
  [0, -1, 1],
  [-1, 1, 0],
  [0, -1, -1],
];
// Scales the blend of a cell's eight corners to fill about -1 to 1, and each to the most a signed byte holds
const VALUE_SCALE = 0.982 * 127;
const SLOPE_SCALE = VALUE_SCALE / NOISE_SLOPE_RANGE;
// Perlin's quintic fade at each sample of a cell, and its slope there
const CELL_SAMPLES: NoiseCellSample[] = Array.from({ length: NOISE_VOLUME_CELL_SAMPLES }, (_sample, index) => {
  const fraction = index / NOISE_VOLUME_CELL_SAMPLES;
  return {
    fade: fraction ** 3 * (fraction * (fraction * 6 - 15) + 10),
    fraction,
    slope: 30 * fraction ** 2 * (fraction - 1) ** 2,
  };
});
// Perlin's gradient noise over a cube of cells that repeats on every side, sampled evenly across each cell: a texel's
// First three bytes are the noise's slope along each axis, as shares of `NOISE_SLOPE_RANGE`, and its fourth the noise.
// A shader reads a texel where it would hash and blend eight corners, which its compiler builds in a twentieth of the
// Time
export const createNoiseVolume = (cellCount: number, seed: number): Int8Array<ArrayBuffer> => {
  const random = createSeededRandom(seed);
  const lattice = Array.from({ length: cellCount ** 3 }, () =>
    takeOne(GRADIENTS, Math.floor(random() * GRADIENTS.length)),
  );
  const readGradient = (x: number, y: number, z: number): NoiseGradient =>
    takeOne(lattice, (x % cellCount) + ((y % cellCount) + (z % cellCount) * cellCount) * cellCount);
  const readSide = (x: number, y: number, z: number): [NoiseGradient, NoiseGradient, NoiseGradient, NoiseGradient] => [
    readGradient(x, y, z),
    readGradient(x, y + 1, z),
    readGradient(x, y, z + 1),
    readGradient(x, y + 1, z + 1),
  ];
  const side = cellCount * NOISE_VOLUME_CELL_SAMPLES;
  const volume = new Int8Array(side ** 3 * CHANNELS);
  for (let cellZ = 0; cellZ < cellCount; cellZ++)
    for (let cellY = 0; cellY < cellCount; cellY++)
      for (let cellX = 0; cellX < cellCount; cellX++) {
        const nearGradients = readSide(cellX, cellY, cellZ);
        const farGradients = readSide(cellX + 1, cellY, cellZ);
        for (const [indexZ, z] of CELL_SAMPLES.entries())
          for (const [indexY, y] of CELL_SAMPLES.entries()) {
            const near = blendRowSide(nearGradients, y, z);
            const far = blendRowSide(farGradients, y, z);
            const row = (cellY * NOISE_VOLUME_CELL_SAMPLES + indexY) * side;
            const layer = (cellZ * NOISE_VOLUME_CELL_SAMPLES + indexZ) * side * side;
            let texel = (layer + row + cellX * NOISE_VOLUME_CELL_SAMPLES) * CHANNELS;
            for (const { fade, fraction, slope } of CELL_SAMPLES) {
              const nearValue = near.base + near.lean * fraction;
              const farValue = far.base + far.lean * (fraction - 1);
              const slopeX = MathUtils.lerp(near.lean, far.lean, fade) + (farValue - nearValue) * slope;
              const slopeY = MathUtils.lerp(
                near.baseY + near.leanY * fraction,
                far.baseY + far.leanY * (fraction - 1),
                fade,
              );
              const slopeZ = MathUtils.lerp(
                near.baseZ + near.leanZ * fraction,
                far.baseZ + far.leanZ * (fraction - 1),
                fade,
              );
              volume[texel++] = Math.round(slopeX * SLOPE_SCALE);
              volume[texel++] = Math.round(slopeY * SLOPE_SCALE);
              volume[texel++] = Math.round(slopeZ * SLOPE_SCALE);
              volume[texel++] = Math.round(MathUtils.lerp(nearValue, farValue, fade) * VALUE_SCALE);
            }
          }
      }
  return volume;
};
