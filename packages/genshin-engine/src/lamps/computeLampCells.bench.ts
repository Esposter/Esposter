import type { Lamp } from "#src/models/lamps/Lamp";

import { computeLampCells } from "#src/lamps/computeLampCells";
import { createLamp } from "#src/lamps/createLamp.test";
import { createSeededRandom } from "#src/random/createSeededRandom";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A town's lamps and a region's, and how far they are spread, in metres
const BENCH_LAMP_COUNTS = [400, 4000];
const BENCH_SPREADS = { region: 3000, town: 500 };
const BENCH_REACH = 25;

// The same lamps close together against spread wide, `vs base` what the more cubes cost within each count
describe(computeLampCells, () => {
  test.for(BENCH_LAMP_COUNTS)("%i lamps", async (count, { bench }) => {
    const createLamps = (spread: number): Lamp[] => {
      const random = createSeededRandom(1);
      return Array.from({ length: count }, () =>
        createLamp({ position: [random() * spread, random() * 100, random() * spread], reach: BENCH_REACH }),
      );
    };
    const townLamps = createLamps(BENCH_SPREADS.town);
    const regionLamps = createLamps(BENCH_SPREADS.region);
    await bench.compare(
      bench("close together", () => {
        computeLampCells(townLamps);
      }),
      bench("spread wide", () => {
        computeLampCells(regionLamps);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
