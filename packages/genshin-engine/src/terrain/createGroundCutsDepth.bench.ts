import { createGroundCutsDepth } from "#src/terrain/createGroundCutsDepth";
import { createGroundCutsGrid } from "#src/terrain/createGroundCutsGrid";
import { BENCHMARK_RUN_OPTIONS } from "@esposter/shared-node/bench";
import { describe, test } from "vitest";

// A finest tile's padded vertices at the world's resolution: 32 cells over 16 metres, two vertices past each side
const SIDE = 37;
const STEP = 0.5;
const SPACING = 2;
// Nodes along a side of the ground that is cut: a hamlet's and a city's
const BENCH_NODES_PER_SIDE = [32, 256];

// A tile's reads inside the cuts, and past them, where every node is missed, and laying the nodes out in their grid
describe(createGroundCutsDepth, () => {
  test.for(BENCH_NODES_PER_SIDE)("%i nodes a side", async (nodesPerSide, { bench }) => {
    const cuts = {
      runs: Array.from({ length: nodesPerSide }, (_value, row) => ({
        column: 0,
        depths: Array.from({ length: nodesPerSide }, () => 1),
        row,
      })),
      spacing: SPACING,
    };
    const getDepth = createGroundCutsDepth(createGroundCutsGrid(cuts));
    const readTile = (offset: number) => {
      for (let row = 0; row < SIDE; row++)
        for (let column = 0; column < SIDE; column++) getDepth(offset + column * STEP, row * STEP);
    };
    await bench.compare(
      bench("a tile past the cuts", () => {
        readTile(-nodesPerSide * SPACING);
      }),
      bench("a tile inside the cuts", () => {
        readTile(0);
      }),
      bench("laying out the grid", () => {
        createGroundCutsGrid(cuts);
      }),
      BENCHMARK_RUN_OPTIONS,
    );
  });
});
