import type { WaterSurface } from "#src/models/water/WaterSurface";

import { createWaterSurfacesGeometry } from "#src/water/createWaterSurfacesGeometry";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A region's still waters, and ten times as many
const BENCH_SURFACE_COUNTS = [100, 1000];
// Surfaces of an outline of the corners round a circle
const createSurfaces = (count: number, cornerCount: number): WaterSurface[] =>
  Array.from({ length: count }, (_surface, index) => ({
    level: index,
    outline: Array.from({ length: cornerCount }, (_corner, corner) => {
      const angle = (corner / cornerCount) * Math.PI * 2;
      return { x: Math.cos(angle), z: Math.sin(angle) };
    }),
  }));

// Squares of open sea against ponds of many corners, `vs base` their throughput ratio within each count
describe(createWaterSurfacesGeometry, () => {
  test.for(BENCH_SURFACE_COUNTS)("%i surfaces", async (count, { bench }) => {
    const squares = createSurfaces(count, 4);
    const ponds = createSurfaces(count, 16);
    await bench.compare(
      bench("squares", () => {
        createWaterSurfacesGeometry(squares);
      }),
      bench("ponds", () => {
        createWaterSurfacesGeometry(ponds);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
