import { NOISE_VOLUME_CELLS, NOISE_VOLUME_SEED } from "#src/noise/constants";
import { createNoiseVolume } from "#src/noise/createNoiseVolume";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// The engine's own volume and one of half its cells a side, an eighth of the texels
const HALF_CELLS = NOISE_VOLUME_CELLS / 2;

describe(createNoiseVolume, () => {
  test("a volume of each side", async ({ bench }) => {
    await bench.compare(
      bench(`${HALF_CELLS} cells a side`, () => {
        createNoiseVolume(HALF_CELLS, NOISE_VOLUME_SEED);
      }),
      bench(`${NOISE_VOLUME_CELLS} cells a side`, () => {
        createNoiseVolume(NOISE_VOLUME_CELLS, NOISE_VOLUME_SEED);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
