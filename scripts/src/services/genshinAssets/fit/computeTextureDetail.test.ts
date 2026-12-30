import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { computeTextureDetail } from "#src/services/genshinAssets/fit/computeTextureDetail";
import { computeStatisticalStructure } from "#src/services/genshinParity/passes/computeStatisticalStructure";
import { takeOne } from "@esposter/shared";
import {
  computeSurfaceOctaves,
  createNoiseVolume,
  NOISE_TURN,
  NOISE_VOLUME_CELL_SAMPLES,
  NOISE_VOLUME_CELLS,
  NOISE_VOLUME_SEED,
} from "genshin-engine";
import { MathUtils, Vector3 } from "three";
import { describe, expect, test } from "vitest";

const toLuminance = (texture: Texture): Float32Array => Float32Array.from(texture.data, (byte) => byte / 128);

describe(computeTextureDetail, () => {
  const SIZE = 128;

  // A grey texture of the luminance each texel is given, as bytes
  const createTexture = (luminance: (x: number, y: number) => number): Texture => {
    const data = Buffer.alloc(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) data[y * SIZE + x] = Math.round(luminance(x, y));
    return { data, info: { channels: 1, height: SIZE, width: SIZE } };
  };

  test("reads no detail off a flat texture", () => {
    expect.hasAssertions();
    expect(
      computeTextureDetail(
        createTexture(() => 128),
        2,
      ),
    ).toStrictEqual({ bands: [0, 0, 0, 0], metresPerTexel: 2, variance: 0 });
  });
});

describe("detail closure", () => {
  const SIZE = 128;
  const FULL_MASK = new Uint8Array(SIZE * SIZE).fill(1);
  // The structure error a surface matched in distribution is held to: a reproduction of its export within the gate
  const GATE = 0.25;
  // The metres a texel of a test texture spans, a base map's
  const METRES_PER_TEXEL = 2;

  const NOISE_SIDE = NOISE_VOLUME_CELLS * NOISE_VOLUME_CELL_SAMPLES;
  const noiseVolume = createNoiseVolume(NOISE_VOLUME_CELLS, NOISE_VOLUME_SEED);

  // The engine's noise at a point of the ground, its volume read as `createNoiseNode` reads it: turned, and blended
  // Between the eight samples around the point
  const readNoise = (x: number, y: number): number => {
    const point = new Vector3(x, y, 0).applyMatrix3(NOISE_TURN).multiplyScalar(NOISE_VOLUME_CELL_SAMPLES);
    const corner = point.clone().floor();
    const fraction = point.sub(corner);
    const readSample = (offsetX: number, offsetY: number, offsetZ: number): number => {
      const [sampleX, sampleY, sampleZ] = [corner.x + offsetX, corner.y + offsetY, corner.z + offsetZ].map((sample) =>
        MathUtils.euclideanModulo(sample, NOISE_SIDE),
      ) as [number, number, number];
      return takeOne(noiseVolume, (sampleX + (sampleY + sampleZ * NOISE_SIDE) * NOISE_SIDE) * 4 + 3) / 127;
    };
    const readRow = (offsetY: number, offsetZ: number): number =>
      MathUtils.lerp(readSample(0, offsetY, offsetZ), readSample(1, offsetY, offsetZ), fraction.x);
    return MathUtils.lerp(
      MathUtils.lerp(readRow(0, 0), readRow(1, 0), fraction.y),
      MathUtils.lerp(readRow(0, 1), readRow(1, 1), fraction.y),
      fraction.z,
    );
  };

  // The luminance the engine draws from its octaves.
  // Each is a unit-amplitude noise at the octave's world frequency, scaled by its amplitude.
  // `createSurfaceDetailNode` multiplies the colour by it.
  // An offset moves the noise to another realisation of the same statistics.
  // So an export and its reproduction share no texel.
  const createNoiseLuminance =
    (octaves: { amplitude: number; frequency: number }[], offset: number) =>
    (x: number, y: number): number => {
      const variation = octaves.reduce(
        (sum, { amplitude, frequency }) =>
          sum +
          amplitude *
            readNoise((x + offset) * METRES_PER_TEXEL * frequency, (y + offset) * METRES_PER_TEXEL * frequency),
        0,
      );
      return 128 * (1 + variation);
    };

  // A grey texture of the luminance each texel is given, as bytes
  const createTexture = (luminance: (x: number, y: number) => number): Texture => {
    const data = Buffer.alloc(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) data[y * SIZE + x] = Math.round(luminance(x, y));
    return { data, info: { channels: 1, height: SIZE, width: SIZE } };
  };

  test("reproduces an export's band energies within the gate from octaves fitted to it", () => {
    expect.hasAssertions();

    // An export whose detail is the engine's own noise at three of its octave texel frequencies, another realisation
    const exported = createTexture(
      createNoiseLuminance(
        [
          { amplitude: 0.05, frequency: 0.3 / METRES_PER_TEXEL },
          { amplitude: 0.1, frequency: 0.1 / METRES_PER_TEXEL },
          { amplitude: 0.04, frequency: 0.033 / METRES_PER_TEXEL },
        ],
        37.3,
      ),
    );
    const detail = computeTextureDetail(exported, METRES_PER_TEXEL);
    if (!detail) throw new Error("the export holds detail");
    const ours = createTexture(createNoiseLuminance(computeSurfaceOctaves(detail), 0));

    expect(
      computeStatisticalStructure(toLuminance(exported), toLuminance(ours), FULL_MASK, FULL_MASK, SIZE, SIZE),
    ).toBeLessThan(GATE);
  });
});
