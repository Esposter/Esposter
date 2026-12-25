import type { WaterSurface } from "#src/models/water/WaterSurface";

import { createWaterLevelQuery } from "#src/water/createWaterLevelQuery";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A region's still waters, and ten times as many
const BENCH_SURFACE_COUNTS = [100, 1000];
const CORNER_COUNT = 16;
const SPACING = 10;
// Ponds of many corners in a row, each as wide as the dry land between it and the next
const createPonds = (count: number): WaterSurface[] =>
  Array.from({ length: count }, (_pond, index) => ({
    level: 0,
    outline: Array.from({ length: CORNER_COUNT }, (_corner, corner) => {
      const angle = (corner / CORNER_COUNT) * Math.PI * 2;
      return { x: index * SPACING + (Math.cos(angle) * SPACING) / 4, z: (Math.sin(angle) * SPACING) / 4 };
    }),
  }));

// The level read in a pond, on the dry land beside it and out in the world's sea, `vs base` their throughput ratio
// Within each count
describe(createWaterLevelQuery, () => {
  test.for(BENCH_SURFACE_COUNTS)("%i surfaces", async (count, { bench }) => {
    const getWaterLevel = createWaterLevelQuery(0, [createPonds(count)]);
    const middle = Math.floor(count / 2) * SPACING;
    await bench.compare(
      bench("in a pond", () => {
        getWaterLevel(middle, 0);
      }),
      bench("on dry land", () => {
        getWaterLevel(middle + SPACING / 2, 0);
      }),
      bench("in the sea", () => {
        getWaterLevel(-SPACING, 0);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
