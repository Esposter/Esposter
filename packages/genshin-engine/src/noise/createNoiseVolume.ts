import { NOISE_SLOPE_RANGE, NOISE_VOLUME_CELL_SAMPLES } from "#src/noise/constants";
import { createSeededRandom } from "#src/random/createSeededRandom";
import { takeOne } from "#src/services/shared/takeOne";

// A sample's place across a cell: the share of the cell behind it, the share of the far corner in the blend there, and
// How fast that share grows
interface CellSample {
  fade: number;
  fraction: number;
  slope: number;
}
// A gradient of the lattice, along each axis
type Gradient = [number, number, number];
// The four corners on one side of a cell across x, blended at a row's y and z: what the row's noise starts from on that
// Side, how far it leans a cell along x, and how fast each changes along y and z
interface RowSide {
  base: number;
  baseY: number;
  baseZ: number;
  lean: number;
  leanY: number;
  leanZ: number;
}

const CHANNELS = 4;
// Perlin's own gradients: the twelve directions to a cube's edges, four of them held twice to fill sixteen
const GRADIENTS: Gradient[] = [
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
const CELL_SAMPLES: CellSample[] = Array.from({ length: NOISE_VOLUME_CELL_SAMPLES }, (_sample, index) => {
  const fraction = index / NOISE_VOLUME_CELL_SAMPLES;
  return {
    fade: fraction ** 3 * (fraction * (fraction * 6 - 15) + 10),
    fraction,
    slope: 30 * fraction ** 2 * (fraction - 1) ** 2,
  };
});
const lerp = (from: number, to: number, share: number): number => from + (to - from) * share;

const blendRowSide = (
  [nearLow, farLow, nearHigh, farHigh]: [Gradient, Gradient, Gradient, Gradient],
  y: CellSample,
  z: CellSample,
): RowSide => {
  const blend = (low: number, far: number, high: number, farthest: number): number =>
    lerp(lerp(low, far, y.fade), lerp(high, farthest, y.fade), z.fade);
  const nearLowRamp = nearLow[1] * y.fraction + nearLow[2] * z.fraction;
  const farLowRamp = farLow[1] * (y.fraction - 1) + farLow[2] * z.fraction;
  const nearHighRamp = nearHigh[1] * y.fraction + nearHigh[2] * (z.fraction - 1);
  const farHighRamp = farHigh[1] * (y.fraction - 1) + farHigh[2] * (z.fraction - 1);
  return {
    base: blend(nearLowRamp, farLowRamp, nearHighRamp, farHighRamp),
    baseY:
      blend(nearLow[1], farLow[1], nearHigh[1], farHigh[1]) +
      lerp(farLowRamp - nearLowRamp, farHighRamp - nearHighRamp, z.fade) * y.slope,
    baseZ:
      blend(nearLow[2], farLow[2], nearHigh[2], farHigh[2]) +
      lerp(nearHighRamp - nearLowRamp, farHighRamp - farLowRamp, y.fade) * z.slope,
    lean: blend(nearLow[0], farLow[0], nearHigh[0], farHigh[0]),
    leanY: lerp(farLow[0] - nearLow[0], farHigh[0] - nearHigh[0], z.fade) * y.slope,
    leanZ: lerp(nearHigh[0] - nearLow[0], farHigh[0] - farLow[0], y.fade) * z.slope,
  };
};
// Perlin's gradient noise over a cube of cells that repeats on every side, sampled evenly across each cell: a texel's
// First three bytes are the noise's slope along each axis, as shares of `NOISE_SLOPE_RANGE`, and its fourth the noise.
// A shader reads a texel where it would hash and blend eight corners, which its compiler builds in a twentieth of the
// Time
export const createNoiseVolume = (cellCount: number, seed: number): Int8Array<ArrayBuffer> => {
  const random = createSeededRandom(seed);
  const lattice = Array.from({ length: cellCount ** 3 }, () =>
    takeOne(GRADIENTS, Math.floor(random() * GRADIENTS.length)),
  );
  const readGradient = (x: number, y: number, z: number): Gradient =>
    takeOne(lattice, (x % cellCount) + ((y % cellCount) + (z % cellCount) * cellCount) * cellCount);
  const readSide = (x: number, y: number, z: number): [Gradient, Gradient, Gradient, Gradient] => [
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
              const slopeX = lerp(near.lean, far.lean, fade) + (farValue - nearValue) * slope;
              const slopeY = lerp(near.baseY + near.leanY * fraction, far.baseY + far.leanY * (fraction - 1), fade);
              const slopeZ = lerp(near.baseZ + near.leanZ * fraction, far.baseZ + far.leanZ * (fraction - 1), fade);
              volume[texel++] = Math.round(slopeX * SLOPE_SCALE);
              volume[texel++] = Math.round(slopeY * SLOPE_SCALE);
              volume[texel++] = Math.round(slopeZ * SLOPE_SCALE);
              volume[texel++] = Math.round(lerp(nearValue, farValue, fade) * VALUE_SCALE);
            }
          }
      }
  return volume;
};
