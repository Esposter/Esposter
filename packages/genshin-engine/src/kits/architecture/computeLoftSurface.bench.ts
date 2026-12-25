import type { Loft } from "#src/models/kits/architecture/Loft";

import { computeLoftSurface } from "#src/kits/architecture/computeLoftSurface";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A lamp's lofts and a palace's
const BENCH_LOFT_COUNTS = [20, 500];
// Lofts of a four-cornered outline over two rings, a wall's block, each with every face drawn or the front one alone
const toLofts = (count: number, faces?: number[]): Loft[] =>
  Array.from({ length: count }, (_loft, index) => ({
    color: 0xffffff,
    ...(faces && { faces }),
    outline: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    rings: [
      [index, 0, 0, 1, 1],
      [index + 1, 0, 0, 1, 1],
    ],
    rotation: [0, 0, 0, 1],
  }));

// A mesh's lofts drawn whole against each drawing one face, as a wall seen from its front does, `vs base` their
// Throughput ratio within each count
describe(computeLoftSurface, () => {
  test.for(BENCH_LOFT_COUNTS)("%i lofts", async (count, { bench }) => {
    const wholeLofts = toLofts(count);
    const frontLofts = toLofts(count, [0]);
    await bench.compare(
      bench("every face", () => {
        computeLoftSurface(wholeLofts);
      }),
      bench("one face", () => {
        computeLoftSurface(frontLofts);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
