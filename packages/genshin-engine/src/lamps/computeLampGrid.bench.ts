import type { Lamp } from "#src/models/lamps/Lamp";

import { computeLampGrid } from "#src/lamps/computeLampGrid";
import { createSeededRandom } from "#src/random/createSeededRandom";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A street's lamps and a city's, and how far they are spread, in metres
const BENCH_LAMP_COUNTS = [100, 2000];
const BENCH_SPREADS = { city: 1000, street: 200 };

// The same lamps close together against spread wide, `vs base` what the emptier grid costs within each count
describe(computeLampGrid, () => {
  test.for(BENCH_LAMP_COUNTS)("%i lamps", async (count, { bench }) => {
    const toLamps = (spread: number): Lamp[] => {
      const random = createSeededRandom(1);
      return Array.from({ length: count }, () => ({
        flux: [1, 1, 1],
        position: [random() * spread, random() * 100, random() * spread],
      }));
    };
    const streetLamps = toLamps(BENCH_SPREADS.street);
    const cityLamps = toLamps(BENCH_SPREADS.city);
    await bench.compare(
      bench("close together", () => {
        computeLampGrid(streetLamps);
      }),
      bench("spread wide", () => {
        computeLampGrid(cityLamps);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
